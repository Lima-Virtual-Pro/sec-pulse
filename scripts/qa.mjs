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

assert.match(html, /version: '4.5.5'/);
assert.match(html, /audit-trace\.3/);
assert.match(html, /add\('Informativa','CSP não encontrada no HTML'/);
assert.match(html, /Índice de triagem:/);
assert.match(html, /Não verificável pelo navegador/);
assert.match(html, /não comprova ausência no servidor/);
assert.match(html, /status:f.status\|\|'needs-review'/);
assert.match(html, /Status da evidência/);
assert.match(html, /esc\(r\.value\.substring\(0, 10\)\)/, 'secret scanner output must be HTML-escaped');
assert.match(html, /esc\(val\)/, 'domain header values must be HTML-escaped');
assert.match(login, /redirectTo:\s*"https:\/\/secpulse\.limavirtual\.com\.br\//, 'Google OAuth must return to canonical SecPulse domain');
assert.match(auth, /flowType:\s*"pkce"/, 'Supabase auth must use PKCE');
assert.match(auth, /detectSessionInUrl:\s*true/, 'OAuth callback must be detected from URL');
assert.match(auth, /persistSession:\s*true/, 'session persistence must remain enabled');
assert.match(html, /Análise, gestão de riscos e apoio à segurança digital/, 'professional footer positioning must be present');
assert.match(html, /contexto, o escopo e a criticidade do ambiente analisado/, 'footer must explain contextual interpretation');
assert.doesNotMatch(html, /Não é certificação nem substitui avaliação especializada/, 'obsolete footer disclaimer must not return');
assert.match(html, /esc\(r\.value\.substring\(0, 10\)\)/, 'secret scanner output must be escaped');
assert.match(html, /esc\(val\)/, 'domain header values must be escaped');
console.log('SecPulse QA automatizado: verificações de versão, isolamento local, OAuth/PKCE, sessão, rodapé e escape HTML aprovadas.');

