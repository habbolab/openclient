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
  };
}
__name(createBrowserDesktopHost, "createBrowserDesktopHost");
