function createBrowserHttpRequestResolver(options) {
  return (address) => {
    try {
      // patch 074-protocol-relative-addresses
      let url = new URL(
        /^\/\//.test(address) && !/^https?:$/.test(new URL(options.baseUrl).protocol) ? `https:${address}` : address,
        options.baseUrl,
      );
      // end patch 074-protocol-relative-addresses
      if (options.classicProduction && url.pathname.toLowerCase().endsWith(".swf")) {
        url.pathname = `${url.pathname.slice(0, -4)}.hab`;
      }
      return url.toString();
    } catch {
      return address;
    }
  };
}
__name(createBrowserHttpRequestResolver, "createBrowserHttpRequestResolver");
function productionStartupArguments(session, spaWeb = false) {
  if (typeof session != "object" || session == null) throw new Error("Missing classic launcher session.");
  let args = Object.fromEntries(Object.entries(session));
  // patch 078-any-server-name
  if (typeof args.server != "string" || !/^[a-z][a-z0-9]{1,17}$/.test(args.server))
    throw new Error("Invalid classic launcher hotel.");
  // end patch 078-any-server-name
  // patch 079-ticket-later
  if (typeof args.ticket != "string")
    // end patch 079-ticket-later
    throw new Error("The classic launcher must provide an SSO ticket.");
  if (typeof args.websocketUrl != "string" || new URL(args.websocketUrl).protocol !== "wss:")
    throw new Error("The classic launcher must provide a secure WebSocket endpoint.");
  if (typeof args.websiteUrl != "string" || new URL(args.websiteUrl).protocol !== "https:")
    throw new Error("The classic launcher must provide a secure hotel website.");
  let locale = args.server.replace(/^hh/, "").replace("us", "en").replace("br", "pt");
  let websiteUrl = args.websiteUrl.replace(/\/$/, "");
  let startupArguments = {
    server: args.server,
    ticket: args.ticket,
    web_api_support: "false",
    [`connection.info.host.${locale}`]: args.websocketUrl,
    [`connection.info.port.${locale}`]: "0",
    [`url.prefix.${locale}`]: websiteUrl,
    [`web.api.${locale}`]: websiteUrl,
    [`pocket.api.${locale}`]: websiteUrl,
    // patch 068-gamedata-source
    "gamedata.hashes.url": `${typeof args.gamedataUrl == "string" ? args.gamedataUrl.replace(/\/$/, "") : websiteUrl}/gamedata/hashes`,
    "gamedata.hashes2.url": `${typeof args.gamedataUrl == "string" ? args.gamedataUrl.replace(/\/$/, "") : websiteUrl}/gamedata/hashes2`,
    // end patch 068-gamedata-source
  };
  return [
    ...Object.entries(startupArguments).flatMap(([key, value]) => [`-${key}`, value]),
    ...(spaWeb ? ["-spaweb", "1"] : []),
  ];
}
__name(productionStartupArguments, "productionStartupArguments");
function getHabbletPath(habblet) {
  switch (habblet) {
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
function openHabbletPage(habblet, websiteUrl, openPage) {
  let habbletPath = getHabbletPath(habblet);
  return habbletPath !== null && openPage(`${websiteUrl.replace(/\/$/, "")}${habbletPath}`, "habboMain");
}
__name(openHabbletPage, "openHabbletPage");
function installDefaultWebNavigation(navigation, getBaseUrl, openPage) {
  navigation.openPage ??= (page) => {
    if (typeof page != "string" || page.trim() === "") return false;
    try {
      return openPage(new URL(page, getBaseUrl() || void 0).href, "habboMain");
    } catch {
      return false;
    }
  };
  navigation.openExternalLink ??= (link) => openPage(typeof link == "string" ? unescape(link) : link, "habboMain");
  navigation.openWebPageAndMinimizeClient ??= () => {};
  navigation.openHabblet ??= (habblet) => openHabbletPage(habblet, getBaseUrl(), openPage);
  navigation.openNews ??= () => openHabbletPage("news", getBaseUrl(), openPage);
  navigation.openAvatars ??= () => openHabbletPage("avatars", getBaseUrl(), openPage);
}
__name(installDefaultWebNavigation, "installDefaultWebNavigation");
function installWebsiteBridge(hostWindow, websiteUrl) {
  let origin = new URL(websiteUrl).origin;
  if (origin !== hostWindow.location.origin || hostWindow.parent === hostWindow)
    throw new Error("Invalid classic website host.");
  let postToParent = __name((call, target) => {
    hostWindow.parent.postMessage({ call, target }, origin);
  }, "send");
  let externalInterface = Reflect.get(hostWindow, "FlashExternalInterface") ?? { available: true };
  Reflect.set(hostWindow, "FlashExternalInterface", externalInterface);
  externalInterface.heartBeat = () => postToParent("heartbeat");
  externalInterface.disconnect = () => postToParent("disconnect");
  externalInterface.reconnectAfterDisconnect = () => reloadWebsite(hostWindow);
  externalInterface.logout = () => postToParent("logout");
  externalInterface.openPage = (page) => {
    if (typeof page != "string" || page.trim() === "") return;
    let url = new URL(page, origin);
    if (!(url.protocol !== "http:" && url.protocol !== "https:")) {
      if (url.origin !== origin || /^\/api\/public\/api-docs\/?$/.test(url.pathname)) {
        hostWindow.open(url.href, "habboMain");
      } else {
        if (/^(?:https?:)?\/\//i.test(page.trim())) {
          postToParent("open-page", `${url.pathname}${url.search}${url.hash}`);
        } else {
          postToParent("open-page", page);
        }
      }
    }
  };
  externalInterface.openHabblet = (habblet) => {
    let habbletPath = getHabbletPath(habblet);
    if (habbletPath !== null) {
      postToParent("open-page", habbletPath);
    }
  };
  externalInterface.openAvatars = () => postToParent("open-page", "/settings/avatars");
  externalInterface.openNews = () => postToParent("open-page", "/community/category/all/1/");
  externalInterface.updateFigure = (figure) => {
    if (typeof figure == "string") {
      postToParent("update-figure", figure);
    }
  };
  externalInterface.updateName = (name) => {
    if (typeof name == "string") {
      postToParent("update-name", name);
    }
  };
  externalInterface.updateBuildersClub = (value) => {
    if (typeof value == "boolean") {
      postToParent("update-builders-club", value);
    }
  };
  externalInterface.showInterstitial = () => postToParent("show-interstitial");
  let pendingCalls = [];
  let drainTimer;
  let drain = __name(() => {
    drainTimer = void 0;
    for (let index = 0; index < pendingCalls.length;) {
      let pending = pendingCalls[index];
      let callback =
        pending.callback === "openlink"
          ? Reflect.get(hostWindow, "openlink")
          : pending.callback === "openroom"
            ? Reflect.get(hostWindow, "openroom")
            : Reflect.get(hostWindow, "interstitialCompleted");
      if (typeof callback != "function") {
        index++;
        continue;
      }
      pendingCalls.splice(index, 1);
      callback(pending.target);
    }
    if (pendingCalls.length) {
      drainTimer = hostWindow.setTimeout(drain, 250);
    }
  }, "drain");
  hostWindow.addEventListener(
    "pagehide",
    () => {
      if (drainTimer !== void 0) {
        hostWindow.clearTimeout(drainTimer);
      }
      pendingCalls.length = 0;
    },
    { once: true },
  );
  hostWindow.addEventListener("message", (event) => {
    if (event.origin !== origin || event.source !== hostWindow.parent || !event.data || typeof event.data != "object")
      return;
    let call = Reflect.get(event.data, "call");
    let target = Reflect.get(event.data, "target");
    if (typeof target != "string" || target.length > 4096 || pendingCalls.length >= 32) return;
    let callbackName;
    if (call === "open-link") callbackName = "openlink";
    else if (call === "open-room") callbackName = "openroom";
    else if (call === "interstitial-status") callbackName = "interstitialCompleted";
    else return;
    pendingCalls.push({ callback: callbackName, target });
    if (drainTimer === void 0) {
      drain();
    }
  });
}
__name(installWebsiteBridge, "installWebsiteBridge");
function reloadWebsite(hostWindow) {
  hostWindow.parent.location.reload();
}
__name(reloadWebsite, "reloadWebsite");
