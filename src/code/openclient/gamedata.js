// patch 076-help-pages-from-the-copy
(() => {
  const SITE = /^(?:https?:)?\/\/www\.habbo\.[a-z.]+\/gamedata\/habbopages\//;
  ocFetch.add("pages", (input, init, next) => {
    const copy = globalThis.__GAME_SESSION__?.gamedataUrl;
    const address = typeof input == "string" || input instanceof URL ? String(input) : "";
    if (copy && SITE.test(address)) input = address.replace(SITE, `${copy.replace(/\/$/, "")}/gamedata/habbopages/`);
    return next(input, init);
  });
})();
// end patch 076-help-pages-from-the-copy
