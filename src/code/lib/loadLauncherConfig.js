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
  let a = document.getElementById("app");
  if (a == null) throw new Error("Missing #app root element.");
  return a;
}
__name(ensureRootElement, "ensureRootElement");
async function readStartupArguments() {
  {
    // patch 032-session-global
    if ("__GAME_SESSION__" in globalThis) return productionStartupArguments(globalThis.__GAME_SESSION__, false);
    // end patch 032-session-global
    let t = await fetch(new URL("./session-config.json", import.meta.url), { cache: "no-store" });
    // patch 038-launcher-error-text
    if (!t.ok) throw new Error("This client must be opened from the game site.");
    // end patch 038-launcher-error-text
    return productionStartupArguments(await t.json());
  }
  let a = new URLSearchParams(window.location.search);
  let e = [];
  let r = a.get("habbo_air_tcp_proxy_config");
  for (let [t, i] of a.entries())
    if (!(t === "habbo_air_tcp_proxy_config" || t === airLaunchTokenKey)) {
      e.push(`-${t}`);
      e.push(i);
    }
  if (r != null && r !== "") {
    let t = await loadTcpProxyConfig(r);
    for (let [i, s] of Object.entries(t.startupArguments ?? {})) {
      e.push(`-${i}`);
      e.push(String(s));
    }
  }
  return e;
}
__name(readStartupArguments, "readStartupArguments");
async function loadTcpProxyConfig(a) {
  let e = await fetch(new URL(a, window.location.href));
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
  let a = globalThis;
  let e = (a.FlashExternalInterface ??= { available: true });
  let r = (a.FlashExternalGameInterface ??= {});
  let t = (a.TargetedWebOffer ??= {});
  e.available = true;
  let i = __name((o, d, ...c) => {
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
      let f = c.href;
      return typeof Reflect.get(globalThis, "__flashNavigateToURL") == "function"
        ? (navigateToURL(new URLRequest(f), d), true)
        : d === "_self"
          ? (window.location.assign(f), true)
          : window.open(f, d, "noopener") != null;
    } catch {
      return false;
    }
  }, "openWindow");
  e.logWarn ??= (...o) => {
    i("warn", "logWarn", ...o);
  };
  e.logDebug ??= (...o) => {
    i("log", "logDebug", ...o);
  };
  e.logLoginStep ??= (...o) => {
    i("log", "logLoginStep", ...o);
  };
  e.logError ??= (...o) => {
    i("error", "logError", ...o);
  };
  e.logDisconnection ??= (...o) => {
    i("warn", "logDisconnection", ...o);
  };
  e.logEventLog ??= (...o) => {
    i("log", "logEventLog", ...o);
  };
  e.track ??= (...o) => {
    i("log", "track", ...o);
  };
  e.legacyTrack ??= (...o) => {
    i("log", "legacyTrack", ...o);
  };
  e.loadConversionTrackingFrame ??= () => {};
  e.subscriptionUpdated ??= (...o) => {};
  e.updateBuildersClub ??= (...o) => {};
  e.updateName ??= (...o) => {};
  e.heartBeat ??= () => {};
  e.showInterstitial ??= () => {};
  e.disconnect ??= (...o) => {
    i("warn", "disconnect", ...o);
  };
  e.roomVisited ??= (...o) => {};
  e.updateFigure ??= (...o) => {};
  e.logout ??= () => {};
  e.listPlugins ??= () => Array.from(navigator.plugins ?? [], (o) => o.name || o.filename || "");
  installDefaultWebNavigation(e, () => HabboWebTools.baseUrl, s);
  e.closeWebPageAndRestoreClient ??= () => {};
  e.closeHabblet ??= (o, d) => {
    i("log", "closeHabblet", o, d);
    return true;
  };
  e.openMinimail ??= (o) => {
    i("log", "openMinimail", o);
    return true;
  };
  e.closeNews ??= () => true;
  e.openRoomEnterAd ??= () => true;
  r.showGame ??= (o) => s(o, "habboGame");
  r.hideGame ??= () => {};
  t.checkOffer ??= () => {
    let o = Reflect.get(globalThis, "targetedWebOfferCheckFailed");
    if (typeof o == "function") {
      window.setTimeout(() => {
        try {
          o();
        } catch (d) {
          i("warn", "targetedWebOfferCheckFailed", d);
        }
      }, 0);
    }
    return false;
  };
}
__name(installBrowserExternalInterfaces, "installBrowserExternalInterfaces");
function dispatchFrameEvent(a, e) {
  dispatchFrameEventToBranch(a, e);
}
__name(dispatchFrameEvent, "dispatchFrameEvent");
