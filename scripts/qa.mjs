import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const html = readFileSync('index.html', 'utf8');
const auth = readFileSync('supabase-integration.js', 'utf8');
const login = readFileSync('login.html', 'utf8');

assert.match(html, /secpulse\.studio\.v4/);
assert.match(html, /function loadStateFromKey\(storageKey\)/);
assert.match(html, /APP\.key \+ '\.user\.' \+ nextUserId/);
assert.match(html, /secpulse:auth-user-change/);
assert.match(html, /window\.confirm\('Esta conta Google ainda não possui workspaces próprios/);
assert.match(html, /localStorage\.setItem\(activeStorageKey, JSON\.stringify\(state\)\)/);
assert.doesNotMatch(html, /localStorage\.setItem\(APP\.key, JSON\.stringify\(state\)\)/);
assert.match(auth, /window\.dispatchEvent\(new CustomEvent\("secpulse:auth-user-change"/);
assert.match(auth, /auth\.onAuthStateChange/);
assert.match(auth, /storageKey: "sb-xacuawtdrdqjoyxmkykg-auth-token"/);
assert.match(login, /secpulse\.supabase\.config\.v2/);
assert.match(auth, /secpulse\.supabase\.config\.v2/);
assert.match(html, /Perfil local: /);
console.log('SecPulse QA estático: 13 verificações aprovadas.');
