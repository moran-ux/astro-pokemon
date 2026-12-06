import { dev } from 'astro';
const PORT = Number(process.env.PORT || 4321);
const SRC = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/';
const LOCAL = '/__spring_sprites/';
const colors = ['#78c850','#f08030','#6890f0','#f8d030','#a040a0','#a8a878'];
function sprite(id) {
  const c = colors[Number(id) % colors.length];
  return `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><circle cx="100" cy="100" r="90" fill="${c}"/><path d="M10 100a90 90 0 0 0 180 0z" fill="#fff"/><rect x="10" y="94" width="180" height="12" fill="#222"/><circle cx="100" cy="100" r="24" fill="#fff" stroke="#222" stroke-width="8"/><text x="100" y="60" font-size="28" text-anchor="middle" fill="#fff" font-family="sans-serif">#${id}</text></svg>`;
}
const rewritePlugin = {
  name: 'spring-preview-sprite-rewrite',
  enforce: 'pre',
  transform(code, id) {
    const file = id.split('?')[0];
    if (file.endsWith('.astro') && code.includes(SRC)) {
      return { code: code.split(SRC).join(LOCAL), map: null };
    }
    return null;
  },
};
const integration = {
  name: 'spring-preview-sprites',
  hooks: {
    'astro:config:setup': ({ updateConfig }) => {
      updateConfig({ vite: { plugins: [rewritePlugin] } });
    },
    'astro:server:setup': ({ server }) => {
      server.middlewares.use((req, res, next) => {
        const url = req.url || '';
        if (!url.startsWith(LOCAL)) return next();
        const m = url.slice(LOCAL.length).match(/^(\d+)\.png/);
        if (!m) { res.statusCode = 404; res.end('unsupported'); return; }
        res.setHeader('content-type', 'image/svg+xml');
        res.setHeader('cache-control', 'no-store');
        res.end(sprite(m[1]));
      });
    },
  },
};
await dev({ root: process.cwd(), server: { port: PORT, host: '127.0.0.1' }, integrations: [integration] });
