// Hash the stored strings inside Redis: a conditional hit returns no collection
// bodies, and a miss gets a tag and data from the same atomic snapshot.
const memberSnapshotScript = `
local values, digests = {}, {}
for i, key in ipairs(KEYS) do
  local value = redis.call('GET', key) or '[]'
  values[i] = value
  digests[i] = redis.sha1hex(value)
end
local digest = redis.sha1hex(table.concat(digests))
for _, candidate in ipairs(ARGV) do
  if candidate == digest then return {digest} end
end
return {digest, values}
`;

export function repository(env) {
  const url = env.UPSTASH_REDIS_REST_URL.replace(/\/$/, '');
  const token = env.UPSTASH_REDIS_REST_TOKEN;
  const headers = { Authorization: `Bearer ${token}` };
  const get = (key) => fetch(`${url}/get/${encodeURIComponent(key)}`, { headers }).then(async r => { const d = await r.json(); return d.result; });
  const set = (key, value) => fetch(`${url}/set/${encodeURIComponent(key)}`, { method: 'POST', headers: { ...headers, 'Content-Type': 'text/plain; charset=utf-8' }, body: value }).then(r => r.json());
  const del = (key) => fetch(`${url}/del/${encodeURIComponent(key)}`, { method: 'POST', headers }).then(r => r.json());
  const setnxex = (key, value, ex) => fetch(`${url}/setnxex/${encodeURIComponent(key)}/${encodeURIComponent(value)}/${ex}`, { method: 'POST', headers }).then(r => r.json());
  const key = (environment, type) => `${environment}:${type}`;
  const read = async (environment, type) => { const result = await get(key(environment, type)); return result ? JSON.parse(result) : []; };
  const readMemberSnapshot = async (environment, types, candidates) => {
    const keys = types.map(type => key(environment, type));
    const response = await fetch(url, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: JSON.stringify(['EVAL', memberSnapshotScript, keys.length, ...keys, ...candidates]),
      signal: AbortSignal.timeout(5000)
    });
    if (!response.ok) throw new Error('Could not read the member snapshot');
    const { result } = await response.json();
    if (!Array.isArray(result) || !/^[a-f0-9]{40}$/.test(result[0])) throw new Error('Invalid member snapshot');
    const [digest, values] = result;
    if (values === undefined && candidates.includes(digest)) return { digest };
    if (!Array.isArray(values) || values.length !== types.length || values.some(value => typeof value !== 'string')) {
      throw new Error('Incomplete member snapshot');
    }
    return { digest, collections: new Map(types.map((type, index) => [type, JSON.parse(values[index])])) };
  };
  const write = (environment, type, value) => set(key(environment, type), JSON.stringify(value));
  const withLock = async (environment, callback) => callback();
  return { read, readMemberSnapshot, write, withLock };
}
