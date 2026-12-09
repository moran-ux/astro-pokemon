const spritePlugin = {
  name: "spring-preview-sprites",
  enforce: "pre",
  transform(code, id) {
    const clean = id.split("?")[0];
    if (!clean.endsWith(".astro")) return null;
    const re = /https:\/\/raw\.githubusercontent\.com\/PokeAPI\/sprites\/master\/sprites\/pokemon\/other\/official-artwork\/\$\{id\}\.png/g;
    if (!re.test(code)) return null;
    return { code: code.replace(re, "/__sprite/${id}.svg"), map: null };
  },
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const m = /^\/__sprite\/(\d+)\.svg/.exec(req.url || "");
      if (!m) return next();
      const n = +m[1];
      const hue = (n * 47) % 360;
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 475 475"><circle cx="237" cy="237" r="170" fill="hsl(${hue} 70% 60%)"/><circle cx="237" cy="237" r="170" fill="none" stroke="#222" stroke-width="12"/><rect x="67" y="225" width="340" height="24" fill="#222"/><circle cx="237" cy="237" r="48" fill="#fff" stroke="#222" stroke-width="12"/><text x="237" y="430" font-family="sans-serif" font-size="60" text-anchor="middle" fill="#444">#${n}</text></svg>`;
      res.setHeader("content-type", "image/svg+xml");
      res.end(svg);
    });
  },
};
const { default: dev } = await import("../node_modules/astro/dist/core/dev/index.js");
const port = Number(process.env.PORT || 4321);
await dev({ root: process.cwd(), mode: "development", logLevel: "info", server: { port, host: "127.0.0.1" }, vite: { plugins: [spritePlugin] } });
