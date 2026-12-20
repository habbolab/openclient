var appLifecyclePath = "/__habbo_air_app_lifecycle__";
var launchTokenParam = "habbo_air_launch_token";
function installAppLifecycleBridge() {
  if (typeof window > "u") return () => {};
  let urlSearchParams = new URLSearchParams(window.location.search);
  if (urlSearchParams.get("habbo_air_host") !== "app") return () => {};
  let launchToken = urlSearchParams.get(launchTokenParam) ?? "";
  let url = new URL(appLifecyclePath, window.location.href);
  let closed = false;
  let staleClosed = false;
  let heartbeatTimer = 0;
  let disposed = false;
  let closeStaleLaunch = __name(() => {
    if (!staleClosed) {
      staleClosed = true;
      closed = true;
      window.clearInterval(heartbeatTimer);
      console.warn("[HabboAirLauncher] Closing stale app window after a newer launch claimed the lifecycle.");
      try {
        window.close();
      } catch {}
      window.setTimeout(() => {
        if (!window.closed) {
          window.location.replace("about:blank");
        }
      }, 50);
    }
  }, "closeStaleLaunch");
  let sendSignal = __name((action) => {
    let signalUrl = new URL(url);
    signalUrl.searchParams.set("action", action);
    if (launchToken !== "") {
      signalUrl.searchParams.set(launchTokenParam, launchToken);
    }
    if (action === "close" && typeof navigator.sendBeacon == "function") {
      navigator.sendBeacon(signalUrl, "");
      return;
    }
    fetch(signalUrl, { method: "POST", cache: "no-store", keepalive: action === "close" })
      .then(async (response) => {
        if (!response.ok && response.status !== 409) return;
        let body = null;
        try {
          body = await response.json();
        } catch {
          body = null;
        }
        if (response.status === 409 || body?.stale === true) {
          closeStaleLaunch();
        }
      })
      .catch(() => {});
  }, "sendSignal");
  sendSignal("open");
  heartbeatTimer = window.setInterval(() => {
    sendSignal("heartbeat");
  }, 2e3);
  let closeLifecycle = __name(() => {
    if (!closed) {
      closed = true;
      window.clearInterval(heartbeatTimer);
      if (!disposed) {
        sendSignal("close");
      }
    }
  }, "stopHeartbeat");
  window.addEventListener("pagehide", closeLifecycle, { once: true });
  window.addEventListener("beforeunload", closeLifecycle, { once: true });
  return () => {
    disposed = true;
  };
}
__name(installAppLifecycleBridge, "installAppLifecycleBridge");
