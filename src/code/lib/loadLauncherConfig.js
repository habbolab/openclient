async function loadLauncherConfig() {
  // patch 059-release-layout
  let a = await fetch(new URL("./client.json", import.meta.url));
  // end patch 059-release-layout
  if (!a.ok) throw new Error(`Failed to load launcher config: HTTP ${a.status}`);
  // patch 001-optional-key-exchange
  let e = await a.json();
  ocProtocol.useKey(e?.key, "client.json");
  // end patch 001-optional-key-exchange
  // patch 065-protocol-file
  let p = typeof e?.protocol == "string" ? e.protocol.trim() : "";
  if (p) {
    if (!/^[a-z0-9][a-z0-9_.-]{0,63}$/.test(p)) throw new Error("client.json: protocol is not a protocol file name");
    let o = await fetch(new URL(`./protocols/${p}.json`, import.meta.url));
    if (!o.ok) throw new Error(`client.json: protocol ${p}: HTTP ${o.status}`);
    ocProtocol.apply(await o.json(), `protocols/${p}.json`);
  }
  // end patch 065-protocol-file
  return e;
}
__name(loadLauncherConfig, "loadLauncherConfig");
function ensureRootElement() {
  let elementById = document.getElementById("app");
  if (elementById == null) throw new Error("Missing #app root element.");
  return elementById;
}
__name(ensureRootElement, "ensureRootElement");
async function readStartupArguments() {
  {
    // patch 032-session-global
    if ("__GAME_SESSION__" in globalThis) return productionStartupArguments(globalThis.__GAME_SESSION__, false);
    // end patch 032-session-global
    let r = await fetch(new URL("./session-config.json", import.meta.url), { cache: "no-store" });
    // patch 038-launcher-error-text
    if (!r.ok) throw new Error("This client must be opened from the game site.");
    // end patch 038-launcher-error-text
    return productionStartupArguments(await r.json());
  }
  let urlSearchParams = new URLSearchParams(window.location.search);
  let e = [];
  let t = urlSearchParams.get("habbo_air_tcp_proxy_config");
  for (let [r, a] of urlSearchParams.entries())
    if (!(r === "habbo_air_tcp_proxy_config" || r === airLaunchTokenKey)) {
      e.push(`-${r}`);
      e.push(a);
    }
  if (t != null && t !== "") {
    let tcpProxyConfig = await loadTcpProxyConfig(t);
    for (let [a, s] of Object.entries(tcpProxyConfig.startupArguments ?? {})) {
      e.push(`-${a}`);
      e.push(String(s));
    }
  }
  return e;
}
__name(readStartupArguments, "readStartupArguments");
async function loadTcpProxyConfig(i) {
  let e = await fetch(new URL(i, window.location.href));
  if (!e.ok) throw new Error(`Failed to load HabboAir TCP proxy config: HTTP ${e.status}`);
  return await e.json();
}
__name(loadTcpProxyConfig, "loadTcpProxyConfig");
function installBrowserExternalInterfaces() {
  if (typeof window > "u") return;
  setExternalInterfaceAllowedCalls([
    "FlashExternalInterface.legacyTrack",
    "FlashExternalInterface.track",
    "FlashExternalInterface.logError",
    "FlashExternalInterface.logLoginStep",
    "FlashExternalInterface.logDisconnection",
    "FlashExternalInterface.reconnectAfterDisconnect",
    "FlashExternalInterface.loadConversionTrackingFrame",
    "FlashExternalInterface.showInterstitial",
    "FlashExternalInterface.updateBuildersClub",
    "FlashExternalInterface.updateName",
    "NewUserReception.newUserCheckHcMembership",
    "TargetedWebOffer.checkOffer",
    "SponsorPay.loadIntegration",
    "SponsorPay.showVideo",
    "SponsorPay.backgroundLoad",
    "supersaverAdsLoadCampaigns",
    "supersaverAdsCamapaignEngage",
    "supersonicAdsLoadCampaigns",
    "supersonicAdsCamapaignEngage",
  ]);
  let i = globalThis;
  let e = (i.FlashExternalInterface ??= { available: true });
  let t = (i.FlashExternalGameInterface ??= {});
  let r = (i.TargetedWebOffer ??= {});
  e.available = true;
  let a = __name((o, d, ...c) => {
    if (o === "warn") {
      console.warn(`[FlashExternalInterface] ${d}`, ...c);
    } else {
      if (o === "error") {
        console.error(`[FlashExternalInterface] ${d}`, ...c);
      }
    }
  }, "log");
  let s = __name((o, d = "_blank") => {
    if (typeof o != "string" || o === "") return false;
    try {
      let c = parseSafeHttpUrl(o, window.location.href);
      if (!c) return false;
      let href = c.href;
      return typeof Reflect.get(globalThis, "__flashNavigateToURL") == "function"
        ? (navigateToURL(new URLRequest(href), d), true)
        : d === "_self"
          ? (window.location.assign(href), true)
          : window.open(href, d, "noopener") != null;
    } catch {
      return false;
    }
  }, "openWindow");
  e.logWarn ??= (...o) => {
    a("warn", "logWarn", ...o);
  };
  e.logDebug ??= (...o) => {
    a("log", "logDebug", ...o);
  };
  e.logLoginStep ??= (...o) => {
    a("log", "logLoginStep", ...o);
  };
  e.logError ??= (...o) => {
    a("error", "logError", ...o);
  };
  e.logDisconnection ??= (...o) => {
    a("warn", "logDisconnection", ...o);
  };
  e.logEventLog ??= (...o) => {
    a("log", "logEventLog", ...o);
  };
  e.track ??= (...o) => {
    a("log", "track", ...o);
  };
  e.legacyTrack ??= (...o) => {
    a("log", "legacyTrack", ...o);
  };
  e.loadConversionTrackingFrame ??= () => {};
  e.subscriptionUpdated ??= (...o) => {};
  e.updateBuildersClub ??= (...o) => {};
  e.updateName ??= (...o) => {};
  e.heartBeat ??= () => {};
  e.showInterstitial ??= () => {};
  e.disconnect ??= (...o) => {
    a("warn", "disconnect", ...o);
  };
  e.roomVisited ??= (...o) => {};
  e.updateFigure ??= (...o) => {};
  e.logout ??= () => {};
  e.listPlugins ??= () => Array.from(navigator.plugins ?? [], (o) => o.name || o.filename || "");
  installDefaultWebNavigation(e, () => HabboWebTools.baseUrl, s);
  e.closeWebPageAndRestoreClient ??= () => {};
  e.closeHabblet ??= (o, d) => {
    a("log", "closeHabblet", o, d);
    return true;
  };
  e.openMinimail ??= (o) => {
    a("log", "openMinimail", o);
    return true;
  };
  e.closeNews ??= () => true;
  e.openRoomEnterAd ??= () => true;
  t.showGame ??= (o) => s(o, "habboGame");
  t.hideGame ??= () => {};
  r.checkOffer ??= () => {
    let o = Reflect.get(globalThis, "targetedWebOfferCheckFailed");
    if (typeof o == "function") {
      window.setTimeout(() => {
        try {
          o();
        } catch (error) {
          a("warn", "targetedWebOfferCheckFailed", error);
        }
      }, 0);
    }
    return false;
  };
}
__name(installBrowserExternalInterfaces, "installBrowserExternalInterfaces");
