import { dev } from 'astro';
const PORT = Number(process.env.PORT || 4321);
const SRC = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/';
const LOCAL = '/__spring_sprites/';
const colors = ['#78c850','#f08030','#6890f0','#f8d030','#a040a0','#a8a878'];
function sprite(id) {
  const c = colors[Number(id) % colors.length];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><circle cx="100" cy="100" r="90" fill="${c}"/><path d="M10 100a90 90 0 0 0 180 0z" fill="#fff"/><rect x="10" y="94" width="180" height="12" fill="#222"/><circle cx="100" cy="100" r="24" fill="#fff" stroke="#222" stroke-width="8"/><text x="100" y="60" font-size="28" text-anchor="middle" fill="#fff" font-family="sans-serif">#${id}</text></svg>`;
}
const integration = {
  name: 'spring-preview-sprites',
  hooks: {
    'astro:server:setup': ({ server }) => {
      server.middlewares.use((req, res, next) => {
        const url = req.url || '';
        if (url.startsWith(LOCAL)) {
          const m = url.slice(LOCAL.length).match(/^(\d+)\.png/);
          if (!m) { res.statusCode = 404; res.end('unsupported'); return; }
          res.setHeader('content-type', 'image/svg+xml');
          res.setHeader('cache-control', 'no-store');
          res.end(sprite(m[1]));
          return;
        }
        const origWrite = res.write.bind(res);
        const origEnd = res.end.bind(res);
        let buf = null;
        res.writeHead = (status, a, b) => {
          if (typeof status === 'number') res.statusCode = status;
          const h = a && typeof a === 'object' ? a : b && typeof b === 'object' ? b : null;
          if (h) {
            if (Array.isArray(h)) { for (let i = 0; i < h.length; i += 2) res.setHeader(h[i], h[i + 1]); }
            else { for (const k of Object.keys(h)) res.setHeader(k, h[k]); }
          }
          if (String(res.getHeader('content-type') || '').includes('text/html')) res.removeHeader('content-length');
          return res;
        };
        const isHtml = () => String(res.getHeader('content-type') || '').includes('text/html');
        const toBuf = (c, e) => (typeof c === 'string' ? Buffer.from(c, typeof e === 'string' ? e : 'utf8') : Buffer.from(c));
        res.write = (chunk, enc, cb) => {
          if (buf === null && isHtml()) buf = [];
          if (buf) { if (chunk) buf.push(toBuf(chunk, enc)); const f = [cb, enc].find((x) => typeof x === 'function'); if (f) f(); return true; }
          return origWrite(chunk, enc, cb);
        };
        res.end = (chunk, enc, cb) => {
          if (buf === null && isHtml()) buf = [];
          if (buf) {
            if (chunk && typeof chunk !== 'function') buf.push(toBuf(chunk, enc));
            const out = Buffer.from(Buffer.concat(buf).toString('utf8').split(SRC).join(LOCAL));
            res.removeHeader('content-length');
            origWrite(out);
            return origEnd();
          }
          return origEnd(chunk, enc, cb);
        };
        next();
      });
    },
  },
};
await dev({ root: process.cwd(), server: { port: PORT, host: '127.0.0.1' }, integrations: [integration] });
