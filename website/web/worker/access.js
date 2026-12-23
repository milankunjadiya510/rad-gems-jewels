// Verifies the Cloudflare Access JWT, so /admin stays closed even if the Access rule is removed.
// Needs ACCESS_TEAM_DOMAIN and ACCESS_AUD; without both, /admin answers "not set up".

let certs = { domain: '', keys: null, fetched: 0 };

const b64urlToBytes = (s) => {
  const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '='));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
};
const b64urlToJson = (s) => JSON.parse(new TextDecoder().decode(b64urlToBytes(s)));

async function publicKeys(domain, refresh = false) {
  const fresh = certs.domain === domain && certs.keys && Date.now() - certs.fetched < 3600e3;
  if (fresh && !refresh) return certs.keys;
  const res = await fetch(`https://${domain}/cdn-cgi/access/certs`);
  if (!res.ok) throw new Error(`certs ${res.status}`);
  const { keys } = await res.json();
  certs = { domain, keys, fetched: Date.now() };
  return keys;
}

/** Signed-in email for a valid token, else null. Throws only when Access is not configured. */
export async function accessUser(request, env) {
  const domain = (env.ACCESS_TEAM_DOMAIN || '').trim();
  const aud = (env.ACCESS_AUD || '').trim();
  if (!domain || !aud) throw new Error('not-configured');

  const token = request.headers.get('cf-access-jwt-assertion');
  if (!token) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;

  let header;
  let payload;
  try {
    header = b64urlToJson(parts[0]);
    payload = b64urlToJson(parts[1]);
  } catch {
    return null;
  }
  if (header.alg !== 'RS256') return null;

  let keys = await publicKeys(domain);
  let jwk = keys.find((k) => k.kid === header.kid);
  // Access rotates its keys; fetch again once if the key is new to us.
  if (!jwk) {
    keys = await publicKeys(domain, true);
    jwk = keys.find((k) => k.kid === header.kid);
  }
  if (!jwk) return null;

  const key = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  const ok = await crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    key,
    b64urlToBytes(parts[2]),
    new TextEncoder().encode(`${parts[0]}.${parts[1]}`),
  );
  if (!ok) return null;

  const now = Math.floor(Date.now() / 1000);
  const audiences = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
  if (!audiences.includes(aud)) return null;
  if (typeof payload.exp !== 'number' || payload.exp < now) return null;
  if (typeof payload.nbf === 'number' && payload.nbf > now + 60) return null;
  if (payload.iss && payload.iss !== `https://${domain}`) return null;
  return typeof payload.email === 'string' ? payload.email : 'signed in';
}
