// Backs up to the user's own OneDrive, into the app's private folder (OneDrive › Apps › <app name>).
// Uses Microsoft's sign-in library. Only asks for access to that one app folder.
import { ONEDRIVE_CLIENT_ID } from './config.js';

const SCOPES = ['Files.ReadWrite.AppFolder'];
let app = null;

export const available = () => !!ONEDRIVE_CLIENT_ID;

function loadScript(src) {
  return new Promise((res, rej) => { const el = document.createElement('script'); el.src = src; el.onload = res; el.onerror = rej; document.head.append(el); });
}

// Call at start-up: also finishes a sign-in that came back from Microsoft's page.
export async function init() {
  if (!available()) return null;
  if (app) return app;
  if (!window.msal) await loadScript(new URL('../vendor/msal-browser.min.js', import.meta.url).href);
  const redirectUri = location.origin + location.pathname.replace(/[^/]*$/, '');
  app = new window.msal.PublicClientApplication({
    auth: { clientId: ONEDRIVE_CLIENT_ID, authority: 'https://login.microsoftonline.com/common', redirectUri, navigateToLoginRequestUrl: false },
    cache: { cacheLocation: 'localStorage' },
  });
  await app.initialize();
  const r = await app.handleRedirectPromise().catch(e => { console.warn(e); return null; });
  if (r && r.account) app.setActiveAccount(r.account);
  else if (!app.getActiveAccount() && app.getAllAccounts()[0]) app.setActiveAccount(app.getAllAccounts()[0]);
  return app;
}

export function account() {
  const a = app && app.getActiveAccount();
  return a ? (a.username || a.name) : null;
}

export async function signIn(after) {
  await init();
  if (after) sessionStorage.setItem('od-after', after);
  await app.loginRedirect({ scopes: SCOPES, prompt: 'select_account' });
}
export function takeAfter() { const a = sessionStorage.getItem('od-after'); sessionStorage.removeItem('od-after'); return a; }

export async function signOut() {
  await init();
  const a = app.getActiveAccount();
  // forget the account in this app only (doesn't sign out of Microsoft everywhere)
  if (a) await app.clearCache({ account: a }).catch(() => {});
  app.setActiveAccount(null);
}

// Returns a token without showing anything, or null if she needs to sign in again.
async function silentToken() {
  await init();
  const a = app.getActiveAccount();
  if (!a) return null;
  try { return (await app.acquireTokenSilent({ scopes: SCOPES, account: a })).accessToken; }
  catch (e) { console.warn('OneDrive needs sign-in again', e); return null; }
}

// Uploads a file. Returns 'ok', or 'signin' when Microsoft needs her to sign in again.
export async function upload(blob, name) {
  const t = await silentToken();
  if (!t) return 'signin';
  const url = `https://graph.microsoft.com/v1.0/me/drive/special/approot:/${encodeURIComponent(name)}:/content`;
  if (blob.size < 4 * 1024 * 1024) {
    const r = await fetch(url, { method: 'PUT', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: blob });
    if (r.status === 401) return 'signin';
    if (!r.ok) throw new Error('OneDrive upload failed: ' + r.status);
    return 'ok';
  }
  // bigger files go up in pieces
  const s = await fetch(url.replace(/:\/content$/, ':/createUploadSession'), { method: 'POST', headers: { Authorization: 'Bearer ' + t, 'Content-Type': 'application/json' }, body: JSON.stringify({ item: { '@microsoft.graph.conflictBehavior': 'replace' } }) });
  if (s.status === 401) return 'signin';
  if (!s.ok) throw new Error('OneDrive upload failed: ' + s.status);
  const { uploadUrl } = await s.json();
  const CH = 5 * 320 * 1024;
  for (let i = 0; i < blob.size; i += CH) {
    const part = blob.slice(i, Math.min(blob.size, i + CH));
    const r = await fetch(uploadUrl, { method: 'PUT', headers: { 'Content-Range': `bytes ${i}-${i + part.size - 1}/${blob.size}` }, body: part });
    if (!r.ok && r.status !== 202) throw new Error('OneDrive upload failed: ' + r.status);
  }
  return 'ok';
}
