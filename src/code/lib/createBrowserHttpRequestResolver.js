function createBrowserHttpRequestResolver(a) {
  return (r) => {
    try {
      // patch 074-protocol-relative-addresses
      let url = new URL(/^\/\//.test(r) && !/^https?:$/.test(new URL(a.baseUrl).protocol) ? `https:${r}` : r, a.baseUrl);
      // end patch 074-protocol-relative-addresses
      if (a.classicProduction && url.pathname.toLowerCase().endsWith(".swf")) {
        url.pathname = `${url.pathname.slice(0, -4)}.hab`;
      }
      return url.toString();
    } catch {
      return r;
    }
  };
}
__name(createBrowserHttpRequestResolver, "createBrowserHttpRequestResolver");
function productionStartupArguments(a, e = false) {
  if (typeof a != "object" || a == null) throw new Error("Missing classic launcher session.");
  let r = Object.fromEntries(Object.entries(a));
  // patch 078-any-server-name
  if (typeof r.server != "string" || !/^[a-z][a-z0-9]{1,17}$/.test(r.server))
    throw new Error("Invalid classic launcher hotel.");
  // end patch 078-any-server-name
  // patch 079-ticket-later
  if (typeof r.ticket != "string")
  // end patch 079-ticket-later
    throw new Error("The classic launcher must provide an SSO ticket.");
  if (typeof r.websocketUrl != "string" || new URL(r.websocketUrl).protocol !== "wss:")
    throw new Error("The classic launcher must provide a secure WebSocket endpoint.");
  if (typeof r.websiteUrl != "string" || new URL(r.websiteUrl).protocol !== "https:")
    throw new Error("The classic launcher must provide a secure hotel website.");
  let t = r.server.replace(/^hh/, "").replace("us", "en").replace("br", "pt");
  let i = r.websiteUrl.replace(/\/$/, "");
  let s = {
    server: r.server,
    ticket: r.ticket,
    web_api_support: "false",
    [`connection.info.host.${t}`]: r.websocketUrl,
    [`connection.info.port.${t}`]: "0",
    [`url.prefix.${t}`]: i,
    [`web.api.${t}`]: i,
    [`pocket.api.${t}`]: i,
    // patch 068-gamedata-source
    "gamedata.hashes.url": `${typeof r.gamedataUrl == "string" ? r.gamedataUrl.replace(/\/$/, "") : i}/gamedata/hashes`,
    "gamedata.hashes2.url": `${typeof r.gamedataUrl == "string" ? r.gamedataUrl.replace(/\/$/, "") : i}/gamedata/hashes2`,
    // end patch 068-gamedata-source
  };
  return [...Object.entries(s).flatMap(([o, d]) => [`-${o}`, d]), ...(e ? ["-spaweb", "1"] : [])];
}
__name(productionStartupArguments, "productionStartupArguments");
function getHabbletPath(i) {
  switch (i) {
    case "avatars":
      return "/settings/avatars";
    case "privacy":
      return "/settings/privacy";
    case "news":
      return "/community/category/all/1/";
    default:
      return null;
  }
}
__name(getHabbletPath, "getHabbletPath");
function openHabbletPage(i, e, t) {
  let habbletPath = getHabbletPath(i);
  return habbletPath !== null && t(`${e.replace(/\/$/, "")}${habbletPath}`, "habboMain");
}
__name(openHabbletPage, "openHabbletPage");
function installDefaultWebNavigation(i, e, t) {
  i.openPage ??= (r) => {
    if (typeof r != "string" || r.trim() === "") return false;
    try {
      return t(new URL(r, e() || void 0).href, "habboMain");
    } catch {
      return false;
    }
  };
  i.openExternalLink ??= (r) => t(typeof r == "string" ? unescape(r) : r, "habboMain");
  i.openWebPageAndMinimizeClient ??= () => {};
  i.openHabblet ??= (r) => openHabbletPage(r, e(), t);
  i.openNews ??= () => openHabbletPage("news", e(), t);
  i.openAvatars ??= () => openHabbletPage("avatars", e(), t);
}
__name(installDefaultWebNavigation, "installDefaultWebNavigation");
function installWebsiteBridge(a, e) {
  let origin = new URL(e).origin;
  if (origin !== a.location.origin || a.parent === a) throw new Error("Invalid classic website host.");
  let t = __name((call, target) => {
    a.parent.postMessage({ call, target }, origin);
  }, "send");
  let i = Reflect.get(a, "FlashExternalInterface") ?? { available: true };
  Reflect.set(a, "FlashExternalInterface", i);
  i.heartBeat = () => t("heartbeat");
  i.disconnect = () => t("disconnect");
  i.reconnectAfterDisconnect = () => reloadWebsite(a);
  i.logout = () => t("logout");
  i.openPage = (c) => {
    if (typeof c != "string" || c.trim() === "") return;
    let url = new URL(c, origin);
    if (!(url.protocol !== "http:" && url.protocol !== "https:")) {
      if (url.origin !== origin || /^\/api\/public\/api-docs\/?$/.test(url.pathname)) {
        a.open(url.href, "habboMain");
      } else {
        if (/^(?:https?:)?\/\//i.test(c.trim())) {
          t("open-page", `${url.pathname}${url.search}${url.hash}`);
        } else {
          t("open-page", c);
        }
      }
    }
  };
  i.openHabblet = (c) => {
    let habbletPath = getHabbletPath(c);
    if (habbletPath !== null) {
      t("open-page", habbletPath);
    }
  };
  i.openAvatars = () => t("open-page", "/settings/avatars");
  i.openNews = () => t("open-page", "/community/category/all/1/");
  i.updateFigure = (c) => {
    if (typeof c == "string") {
      t("update-figure", c);
    }
  };
  i.updateName = (c) => {
    if (typeof c == "string") {
      t("update-name", c);
    }
  };
  i.updateBuildersClub = (c) => {
    if (typeof c == "boolean") {
      t("update-builders-club", c);
    }
  };
  i.showInterstitial = () => t("show-interstitial");
  let s = [];
  let o;
  let d = __name(() => {
    o = void 0;
    for (let c = 0; c < s.length;) {
      let f = s[c];
      let l =
        f.callback === "openlink"
          ? Reflect.get(a, "openlink")
          : f.callback === "openroom"
            ? Reflect.get(a, "openroom")
            : Reflect.get(a, "interstitialCompleted");
      if (typeof l != "function") {
        c++;
        continue;
      }
      s.splice(c, 1);
      l(f.target);
    }
    if (s.length) {
      o = a.setTimeout(d, 250);
    }
  }, "drain");
  a.addEventListener(
    "pagehide",
    () => {
      if (o !== void 0) {
        a.clearTimeout(o);
      }
      s.length = 0;
    },
    { once: true },
  );
  a.addEventListener("message", (c) => {
    if (c.origin !== origin || c.source !== a.parent || !c.data || typeof c.data != "object") return;
    let f = Reflect.get(c.data, "call");
    let l = Reflect.get(c.data, "target");
    if (typeof l != "string" || l.length > 4096 || s.length >= 32) return;
    let b;
    if (f === "open-link") b = "openlink";
    else if (f === "open-room") b = "openroom";
    else if (f === "interstitial-status") b = "interstitialCompleted";
    else return;
    s.push({ callback: b, target: l });
    if (o === void 0) {
      d();
    }
  });
}
__name(installWebsiteBridge, "installWebsiteBridge");
function reloadWebsite(a) {
  a.parent.location.reload();
}
__name(reloadWebsite, "reloadWebsite");
