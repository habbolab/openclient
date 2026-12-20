function installBrowserDesktopHost(i = {}) {
  let browserDesktopHost = createBrowserDesktopHost(i);
  installAirDesktopHost(browserDesktopHost);
  return browserDesktopHost;
}
__name(installBrowserDesktopHost, "installBrowserDesktopHost");
function createBrowserDesktopHost(i = {}) {
  let browserFileBridge = new BrowserFileBridge(i);
  let browserApplicationBridge = new BrowserApplicationBridge(i.reloadOnRestart !== false);
  return {
    fileProxy: browserFileBridge,
    applicationBridge: browserApplicationBridge,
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
