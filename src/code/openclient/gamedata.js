// patch 076-help-pages-from-the-copy
(() => {
  const SITE = /^(?:https?:)?\/\/www\.habbo\.[a-z.]+\/gamedata\/habbopages\//;
  const plain = globalThis.fetch.bind(globalThis);
  globalThis.fetch = (input, init) => {
    const copy = globalThis.__GAME_SESSION__?.gamedataUrl;
    const address = typeof input == "string" || input instanceof URL ? String(input) : "";
    if (copy && SITE.test(address)) input = address.replace(SITE, `${copy.replace(/\/$/, "")}/gamedata/habbopages/`);
    return plain(input, init);
  };
})();
// end patch 076-help-pages-from-the-copy
