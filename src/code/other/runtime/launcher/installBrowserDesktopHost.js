function installBrowserDesktopHost(i = {}) {
  let e = createBrowserDesktopHost(i);
  installAirDesktopHost(e);
  return e;
}
__name(installBrowserDesktopHost, "installBrowserDesktopHost");
function createBrowserDesktopHost(i = {}) {
  let e = new BrowserFileBridge(i);
  let t = new BrowserApplicationBridge(i.reloadOnRestart !== false);
  return {
    fileProxy: e,
    applicationBridge: t,
    application: { versionNumber: i.versionNumber ?? null },
    requestBridge: {
      postJsonRequest: __name((r) => {
        if (typeof window > "u") return false;
        try {
          if (new URL(r, window.location.href).origin !== window.location.origin) return true;
        } catch {}
        return false;
      }, "postJsonRequest"),
    },
  };
}
__name(createBrowserDesktopHost, "createBrowserDesktopHost");
