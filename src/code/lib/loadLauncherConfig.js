async function loadLauncherConfig() {
  // patch 059-release-layout
  let response = await fetch(new URL("./client.json", import.meta.url));
  // end patch 059-release-layout
  if (!response.ok) throw new Error(`Failed to load launcher config: HTTP ${response.status}`);
  // patch 001-optional-key-exchange
  let config = await response.json();
  ocProtocol.useKey(config?.key, "client.json");
  // end patch 001-optional-key-exchange
  // patch 065-protocol-file
  let protocolName = typeof config?.protocol == "string" ? config.protocol.trim() : "";
  if (protocolName) {
    if (!/^[a-z0-9][a-z0-9_.-]{0,63}$/.test(protocolName))
      throw new Error("client.json: protocol is not a protocol file name");
    let protocolResponse = await fetch(new URL(`./protocols/${protocolName}.json`, import.meta.url));
    if (!protocolResponse.ok) throw new Error(`client.json: protocol ${protocolName}: HTTP ${protocolResponse.status}`);
    ocProtocol.apply(await protocolResponse.json(), `protocols/${protocolName}.json`);
  }
  // end patch 065-protocol-file
  return config;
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
    let response = await fetch(new URL("./session-config.json", import.meta.url), { cache: "no-store" });
    // patch 038-launcher-error-text
    if (!response.ok) throw new Error("This client must be opened from the game site.");
    // end patch 038-launcher-error-text
    return productionStartupArguments(await response.json());
  }
  let urlSearchParams = new URLSearchParams(window.location.search);
  let startupArguments = [];
  let tcpProxyConfigPath = urlSearchParams.get("habbo_air_tcp_proxy_config");
  for (let [queryName, queryValue] of urlSearchParams.entries())
    if (!(queryName === "habbo_air_tcp_proxy_config" || queryName === airLaunchTokenKey)) {
      startupArguments.push(`-${queryName}`);
      startupArguments.push(queryValue);
    }
  if (tcpProxyConfigPath != null && tcpProxyConfigPath !== "") {
    let tcpProxyConfig = await loadTcpProxyConfig(tcpProxyConfigPath);
    for (let [argumentName, argumentValue] of Object.entries(tcpProxyConfig.startupArguments ?? {})) {
      startupArguments.push(`-${argumentName}`);
      startupArguments.push(String(argumentValue));
    }
  }
  return startupArguments;
}
__name(readStartupArguments, "readStartupArguments");
async function loadTcpProxyConfig(configPath) {
  let response = await fetch(new URL(configPath, window.location.href));
  if (!response.ok) throw new Error(`Failed to load HabboAir TCP proxy config: HTTP ${response.status}`);
  return await response.json();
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
  let globalScope = globalThis;
  let externalInterface = (globalScope.FlashExternalInterface ??= { available: true });
  let externalGameInterface = (globalScope.FlashExternalGameInterface ??= {});
  let targetedWebOffer = (globalScope.TargetedWebOffer ??= {});
  externalInterface.available = true;
  let log = __name((level, message, ...extraArguments) => {
    if (level === "warn") {
      console.warn(`[FlashExternalInterface] ${message}`, ...extraArguments);
    } else {
      if (level === "error") {
        console.error(`[FlashExternalInterface] ${message}`, ...extraArguments);
      }
    }
  }, "log");
  let openWindow = __name((url, target = "_blank") => {
    if (typeof url != "string" || url === "") return false;
    try {
      let parsedUrl = parseSafeHttpUrl(url, window.location.href);
      if (!parsedUrl) return false;
      let href = parsedUrl.href;
      return typeof Reflect.get(globalThis, "__flashNavigateToURL") == "function"
        ? (navigateToURL(new URLRequest(href), target), true)
        : target === "_self"
          ? (window.location.assign(href), true)
          : window.open(href, target, "noopener") != null;
    } catch {
      return false;
    }
  }, "openWindow");
  externalInterface.logWarn ??= (...args) => {
    log("warn", "logWarn", ...args);
  };
  externalInterface.logDebug ??= (...args) => {
    log("log", "logDebug", ...args);
  };
  externalInterface.logLoginStep ??= (...args) => {
    log("log", "logLoginStep", ...args);
  };
  externalInterface.logError ??= (...args) => {
    log("error", "logError", ...args);
  };
  externalInterface.logDisconnection ??= (...args) => {
    log("warn", "logDisconnection", ...args);
  };
  externalInterface.logEventLog ??= (...args) => {
    log("log", "logEventLog", ...args);
  };
  externalInterface.track ??= (...args) => {
    log("log", "track", ...args);
  };
  externalInterface.legacyTrack ??= (...args) => {
    log("log", "legacyTrack", ...args);
  };
  externalInterface.loadConversionTrackingFrame ??= () => {};
  externalInterface.subscriptionUpdated ??= (...args) => {};
  externalInterface.updateBuildersClub ??= (...args) => {};
  externalInterface.updateName ??= (...args) => {};
  externalInterface.heartBeat ??= () => {};
  externalInterface.showInterstitial ??= () => {};
  externalInterface.disconnect ??= (...args) => {
    log("warn", "disconnect", ...args);
  };
  externalInterface.roomVisited ??= (...args) => {};
  externalInterface.updateFigure ??= (...args) => {};
  externalInterface.logout ??= () => {};
  externalInterface.listPlugins ??= () =>
    Array.from(navigator.plugins ?? [], (plugin) => plugin.name || plugin.filename || "");
  installDefaultWebNavigation(externalInterface, () => HabboWebTools.baseUrl, openWindow);
  externalInterface.closeWebPageAndRestoreClient ??= () => {};
  externalInterface.closeHabblet ??= (habbletName, parameter) => {
    log("log", "closeHabblet", habbletName, parameter);
    return true;
  };
  externalInterface.openMinimail ??= (path) => {
    log("log", "openMinimail", path);
    return true;
  };
  externalInterface.closeNews ??= () => true;
  externalInterface.openRoomEnterAd ??= () => true;
  externalGameInterface.showGame ??= (url) => openWindow(url, "habboGame");
  externalGameInterface.hideGame ??= () => {};
  targetedWebOffer.checkOffer ??= () => {
    let failureCallback = Reflect.get(globalThis, "targetedWebOfferCheckFailed");
    if (typeof failureCallback == "function") {
      window.setTimeout(() => {
        try {
          failureCallback();
        } catch (error) {
          log("warn", "targetedWebOfferCheckFailed", error);
        }
      }, 0);
    }
    return false;
  };
}
__name(installBrowserExternalInterfaces, "installBrowserExternalInterfaces");
