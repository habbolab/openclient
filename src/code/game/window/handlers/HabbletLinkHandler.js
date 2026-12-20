var HabbletLinkHandler = class {
  constructor(windowManager) {
    this._windowManager = windowManager;
  }
  static {
    __name(this, "HabbletLinkHandler");
  }
  get linkPattern() {
    return "habblet/";
  }
  get disposed() {
    return this._windowManager == null;
  }
  linkReceived(link) {
    let parts = link.split("/");
    if (parts.length < 2 || parts[1] !== "open" || parts.length <= 2 || this._windowManager == null) return;
    let habbletName = parts[2];
    if (habbletName === "credits") {
      HabboWebTools.openWebPageAndMinimizeClient(
        this._windowManager.getProperty(ExternalVariables.WEB_SHOP_RELATIVE_URL),
      );
    } else {
      HabboWebTools.openWebHabblet(habbletName);
    }
  }
  dispose() {
    this._windowManager = null;
  }
};
