const { spawn, exec } = require('child_process');
const net = require('net');
const os = require('os');

// Colors for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  bgBlue: '\x1b[44m',
};

// Check if port 4200 is already listening
function isPortOpen(port = 4200) {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(800);
    socket.on('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.on('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.on('error', () => {
      resolve(false);
    });
    socket.connect(port, '127.0.0.1');
  });
}

// Find primary local IPv4
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

// Copy text to Windows clipboard
function copyToClipboard(text) {
  try {
    const proc = spawn('clip', { stdio: ['pipe', 'ignore', 'ignore'] });
    proc.stdin.write(text);
    proc.stdin.end();
  } catch {}
}

// Open URL in default browser
function openBrowser(url) {
  try {
    exec(`start "" "${url}"`);
  } catch {}
}

async function main() {
  console.clear();
  console.log(`
${colors.cyan}${colors.bright}========================================================================${colors.reset}
${colors.magenta}${colors.bright}               ✨ AniFriend - ระบบเปิดแชร์ให้เพื่อนเข้าชม ✨               ${colors.reset}
${colors.cyan}${colors.bright}========================================================================${colors.reset}
`);

  const localIp = getLocalIP();
  let serverProcess = null;
  let tunnelProcess = null;

  // Step 1: Check or start local server
  const alreadyRunning = await isPortOpen(4200);
  if (alreadyRunning) {
    console.log(` ${colors.green}✓${colors.reset} พบเซิร์ฟเวอร์เปิดทำงานอยู่แล้วที่พอร์ต 4200`);
  } else {
    console.log(` ${colors.yellow}⏳ กำลังเริ่มเซิร์ฟเวอร์ AniFriend (ng serve)...${colors.reset}`);
    const isWindows = process.platform === 'win32';
    const npmCmd = isWindows ? 'npm.cmd' : 'npm';
    
    serverProcess = spawn(npmCmd, ['start'], {
      cwd: process.cwd(),
      stdio: ['ignore', 'pipe', 'pipe'],
      shell: true,
    });

    serverProcess.stdout.on('data', () => {});
    serverProcess.stderr.on('data', () => {});

    // Wait until port 4200 is open
    let ready = false;
    for (let i = 0; i < 40; i++) {
      await new Promise((r) => setTimeout(r, 1000));
      ready = await isPortOpen(4200);
      if (ready) break;
    }

    if (!ready) {
      console.log(` ${colors.yellow}⚠️ เซิร์ฟเวอร์กำลังสตาร์ท อาจใช้เวลาสักครู่...${colors.reset}`);
    } else {
      console.log(` ${colors.green}✓${colors.reset} เซิร์ฟเวอร์เริ่มทำงานเรียบร้อยแล้ว`);
    }
  }

  // Step 2: Start Cloudflare Tunnel for friends outside
  console.log(` ${colors.yellow}⏳ กำลังสร้างลิงก์ออนไลน์ผ่าน Cloudflare Tunnel ให้เพื่อนกดเข้า...${colors.reset}`);

  let publicUrl = null;
  const isWindows = process.platform === 'win32';
  const npxCmd = isWindows ? 'npx.cmd' : 'npx';

  tunnelProcess = spawn(npxCmd, ['--yes', 'cloudflared', 'tunnel', '--url', 'http://localhost:4200'], {
    cwd: process.cwd(),
    shell: true,
  });

  const urlRegex = /https:\/\/[a-zA-Z0-9-]+\.trycloudflare\.com/;

  const onData = (data) => {
    const text = data.toString();
    const match = text.match(urlRegex);
    if (match && !publicUrl) {
      publicUrl = match[0];
      displayReadyBox(localIp, publicUrl);
    }
  };

  tunnelProcess.stdout.on('data', onData);
  tunnelProcess.stderr.on('data', onData);

  // Fallback timeout in case cloudflared is taking a moment
  setTimeout(() => {
    if (!publicUrl) {
      displayReadyBox(localIp, null);
    }
  }, 12000);

  // Clean exit handling
  const cleanExit = () => {
    console.log(`\n ${colors.yellow}กำลังปิดระบบ...${colors.reset}`);
    if (tunnelProcess) {
      try { tunnelProcess.kill(); } catch {}
    }
    if (serverProcess) {
      try { serverProcess.kill(); } catch {}
    }
    process.exit(0);
  };

  process.on('SIGINT', cleanExit);
  process.on('SIGTERM', cleanExit);
}

function displayReadyBox(localIp, publicUrl) {
  console.clear();
  console.log(`
${colors.cyan}${colors.bright}========================================================================${colors.reset}
${colors.magenta}${colors.bright}                    🎉 AniFriend พร้อมให้เพื่อนเข้าชมแล้ว! 🎉                  ${colors.reset}
${colors.cyan}${colors.bright}========================================================================${colors.reset}

  ${colors.bright}1. 🏠 เปิดบนเครื่องนี้ (คุณเอง):${colors.reset}
     ${colors.cyan}http://localhost:4200${colors.reset}

  ${colors.bright}2. 📶 เพื่อนที่อยู่ด้วยกัน (Wi-Fi หรือ Hotspot เดียวกัน):${colors.reset}
     ${colors.green}${colors.bright}http://${localIp}:4200${colors.reset}

  ${colors.bright}3. 🌐 เพื่อนคนละบ้าน / ผ่านเน็ตมือถือ (Online Link ทุกที่ทั่วโลก):${colors.reset}
     ${publicUrl 
       ? `${colors.yellow}${colors.bright}${publicUrl}${colors.reset}\n     ${colors.dim}*(คัดลอกลิงก์นี้ส่งให้เพื่อนใน LINE, Discord, หรือ Facebook ได้ทันที!)*${colors.reset}`
       : `${colors.yellow}กำลังเชื่อมต่อ Cloudflare Tunnel... กรุณารอสักครู่${colors.reset}`
     }

${colors.cyan}========================================================================${colors.reset}
  ${colors.white}💡 วิธีแชร์:${colors.reset} ก๊อปลิงก์ในข้อ 2 (ถ้าต่อ Wi-Fi เดียวกัน) หรือข้อ 3 (ถ้าอยู่คนละที่)
  ${colors.white}🛑 วิธีปิด:${colors.reset} กด ${colors.bright}Ctrl + C${colors.reset} ที่หน้าต่างนี้เมื่อเลิกใช้งาน
${colors.cyan}========================================================================${colors.reset}
`);

  if (publicUrl) {
    copyToClipboard(publicUrl);
    console.log(`  ${colors.green}📋 [คัดลอกลิงก์ออนไลน์ใส่คลิปบอร์ดให้อัตโนมัติแล้ว - นำไปกดวาง (Ctrl+V) ได้เลย!]${colors.reset}\n`);
  }

  // Open local browser
  openBrowser('http://localhost:4200');
}

main().catch((err) => {
  console.error('Error starting share:', err);
});
