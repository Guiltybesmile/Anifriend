// ─── Platform Configuration ───
// Toggle logos on/off with a single switch
export const USE_LOGOS = true;  // false = plain color badges only

export interface PlatformMeta {
  label: string;
  color: string;
  icon?: string;
}

export const PLATFORMS: Record<string, PlatformMeta> = {
  'Crunchyroll':       { label: 'Crunchyroll',       color: '#F47521', icon: 'https://www.google.com/s2/favicons?domain=crunchyroll.com&sz=64' },
  'Netflix':           { label: 'Netflix',           color: '#E50914', icon: 'https://www.google.com/s2/favicons?domain=netflix.com&sz=64' },
  'YouTube':           { label: 'YouTube',           color: '#FF0000', icon: 'https://www.google.com/s2/favicons?domain=youtube.com&sz=64' },
  'Bilibili':          { label: 'Bilibili',          color: '#00A1D6', icon: 'https://www.google.com/s2/favicons?domain=bilibili.tv&sz=64' },
  'Muse Thailand':     { label: 'Muse Thailand',     color: '#E60012', icon: 'https://www.google.com/s2/favicons?domain=musethailand.com&sz=64' },
  'Amazon Prime Video':{ label: 'Prime Video',       color: '#00A8E1', icon: 'https://www.google.com/s2/favicons?domain=primevideo.com&sz=64' },
  'Hulu':              { label: 'Hulu',              color: '#1CE783', icon: 'https://www.google.com/s2/favicons?domain=hulu.com&sz=64' },
  'Disney Plus':       { label: 'Disney+',           color: '#113CCF', icon: 'https://www.google.com/s2/favicons?domain=disneyplus.com&sz=64' },
  'Funimation':        { label: 'Funimation',        color: '#5B0BB5', icon: 'https://www.google.com/s2/favicons?domain=funimation.com&sz=64' },
  'HIDIVE':            { label: 'HIDIVE',            color: '#00BAEF', icon: 'https://www.google.com/s2/favicons?domain=hidive.com&sz=64' },
  'iQIYI':             { label: 'iQIYI',             color: '#00BE06', icon: 'https://www.google.com/s2/favicons?domain=iq.com&sz=64' },
  'VIU':               { label: 'VIU',               color: '#FFC211', icon: 'https://www.google.com/s2/favicons?domain=viu.com&sz=64' },
  'WeTV':              { label: 'WeTV',              color: '#01B6A8', icon: 'https://www.google.com/s2/favicons?domain=wetv.vip&sz=64' },
  'TrueID':            { label: 'TrueID',            color: '#ED1C24', icon: 'https://www.google.com/s2/favicons?domain=trueid.net&sz=64' },
  'AIS Play':          { label: 'AIS Play',          color: '#89C540', icon: 'https://www.google.com/s2/favicons?domain=aisplay.th&sz=64' },
};

export function fallbackPlatform(name: string): PlatformMeta {
  return PLATFORMS[name] ?? { label: name, color: '#6b7280' };
}
