import { Injectable, signal, computed } from '@angular/core';
import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { auth } from './firebase.config';

export interface UserProfile {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _user = signal<User | null>(null);
  readonly user = this._user.asReadonly();
  readonly loading = signal<boolean>(true);

  readonly isLoggedIn = computed(() => !!this._user());

  readonly userProfile = computed<UserProfile | null>(() => {
    const u = this._user();
    if (!u) return null;
    return {
      uid: u.uid,
      displayName: u.displayName || u.email?.split('@')[0] || 'User',
      email: u.email,
      photoURL: u.photoURL,
    };
  });

  constructor() {
    onAuthStateChanged(auth, (u) => {
      this._user.set(u);
      this.loading.set(false);
    });
  }

  async loginWithGoogle(): Promise<User> {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    const cred = await signInWithPopup(auth, provider);
    this._user.set(cred.user);
    return cred.user;
  }

  async logout(): Promise<void> {
    await signOut(auth);
    this._user.set(null);
  }
}
