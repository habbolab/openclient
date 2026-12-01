var appLifecyclePath = "/__habbo_air_app_lifecycle__";
var launchTokenParam = "habbo_air_launch_token";
function installAppLifecycleBridge() {
  if (typeof window > "u") return () => {};
  let i = new URLSearchParams(window.location.search);
  if (i.get("habbo_air_host") !== "app") return () => {};
  let e = i.get(launchTokenParam) ?? "";
  let t = new URL(appLifecyclePath, window.location.href);
  let r = false;
  let a = false;
  let s = 0;
  let o = false;
  let d = __name(() => {
    if (!a) {
      a = true;
      r = true;
      window.clearInterval(s);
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
  let c = __name((l) => {
    let b = new URL(t);
    b.searchParams.set("action", l);
    if (e !== "") {
      b.searchParams.set(launchTokenParam, e);
    }
    if (l === "close" && typeof navigator.sendBeacon == "function") {
      navigator.sendBeacon(b, "");
      return;
    }
    fetch(b, { method: "POST", cache: "no-store", keepalive: l === "close" })
      .then(async (_) => {
        if (!_.ok && _.status !== 409) return;
        let u = null;
        try {
          u = await _.json();
        } catch {
          u = null;
        }
        if (_.status === 409 || u?.stale === true) {
          d();
        }
      })
      .catch(() => {});
  }, "sendSignal");
  c("open");
  s = window.setInterval(() => {
    c("heartbeat");
  }, 2e3);
  let f = __name(() => {
    if (!r) {
      r = true;
      window.clearInterval(s);
      if (!o) {
        c("close");
      }
    }
  }, "stopHeartbeat");
  window.addEventListener("pagehide", f, { once: true });
  window.addEventListener("beforeunload", f, { once: true });
  return () => {
    o = true;
  };
}
__name(installAppLifecycleBridge, "installAppLifecycleBridge");
