function installBrowserDesktopHost(options = {}) {
  let browserDesktopHost = createBrowserDesktopHost(options);
  installAirDesktopHost(browserDesktopHost);
  return browserDesktopHost;
}
__name(installBrowserDesktopHost, "installBrowserDesktopHost");
function createBrowserDesktopHost(options = {}) {
  let browserFileBridge = new BrowserFileBridge(options);
  let browserApplicationBridge = new BrowserApplicationBridge(options.reloadOnRestart !== false);
  return {
    fileProxy: browserFileBridge,
    applicationBridge: browserApplicationBridge,
    application: { versionNumber: options.versionNumber ?? null },
    requestBridge: {
      postJsonRequest: __name((url) => {
        if (typeof window > "u") return false;
        try {
          if (new URL(url, window.location.href).origin !== window.location.origin) return true;
        } catch {}
        return false;
      }, "postJsonRequest"),
    },
  };
}
__name(createBrowserDesktopHost, "createBrowserDesktopHost");
