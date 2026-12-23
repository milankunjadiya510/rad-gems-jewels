// Inquiry clicks over the last N days (default 30): CLOUDFLARE_API_TOKEN=... npm run inquiry-report [-- 7]
// Token permission: Account > Account Analytics > Read. Keep it out of git.
const account = process.env.CLOUDFLARE_ACCOUNT_ID ?? 'aba9bd11e7b47f98d7675089d398fe59';
const token = process.env.CLOUDFLARE_API_TOKEN;
const days = Math.max(1, Math.min(90, Number(process.argv[2]) || 30));
if (!token) {
  console.error('Set CLOUDFLARE_API_TOKEN (Account Analytics: Read) first. See the top of this file.');
  process.exit(1);
}

async function sql(query) {
  const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/analytics_engine/sql`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: query,
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return (await res.json()).data;
}

const since = `timestamp > NOW() - INTERVAL '${days}' DAY`;
const total = await sql(`SELECT blob1 AS event, SUM(_sample_interval) AS count FROM rad_events WHERE ${since} GROUP BY event ORDER BY count DESC`);
const pages = await sql(`SELECT blob2 AS page, SUM(_sample_interval) AS count FROM rad_events WHERE ${since} GROUP BY page ORDER BY count DESC LIMIT 15`);
const countries = await sql(`SELECT blob4 AS country, SUM(_sample_interval) AS count FROM rad_events WHERE ${since} GROUP BY country ORDER BY count DESC LIMIT 10`);

console.log(`Inquiry actions, last ${days} days\n`);
console.table(total);
console.log('Pages with the most inquiry actions');
console.table(pages);
console.log('Countries');
console.table(countries);
