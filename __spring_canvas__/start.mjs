// Preview-only: answers the app's server-side PokeAPI list fetches with fixture data (no internet in the sandbox).
const names = "bulbasaur ivysaur venusaur charmander charmeleon charizard squirtle wartortle blastoise caterpie metapod butterfree weedle kakuna beedrill pidgey pidgeotto pidgeot rattata raticate spearow fearow ekans arbok pikachu raichu sandshrew sandslash nidoran-f nidorina nidoqueen nidoran-m nidorino nidoking clefairy clefable vulpix ninetales jigglypuff wigglytuff zubat golbat oddish gloom vileplume paras parasect venonat venomoth diglett dugtrio meowth persian psyduck golduck mankey primeape growlithe arcanine poliwag poliwhirl poliwrath abra kadabra alakazam machop machoke machamp".split(" ");
const list = (n) => ({ count: 1302, next: null, previous: null, results: names.slice(0, n).map((name, i) => ({ name, url: `https://pokeapi.co/api/v2/pokemon/${i + 1}/` })) });
const realFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = typeof input === "string" ? input : input?.url ?? String(input);
  if (url.startsWith("https://pokeapi.co/api/v2/pokemon")) {
    const m = /limit=(\d+)/.exec(url);
    const body = list(m ? Math.min(+m[1], names.length) : 20);
    return new Response(JSON.stringify(body), { status: 200, headers: { "content-type": "application/json" } });
  }
  return realFetch(input, init);
};
await import("./tail.mjs");
