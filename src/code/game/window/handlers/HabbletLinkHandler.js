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
  linkReceived(e) {
    let t = e.split("/");
    if (t.length < 2 || t[1] !== "open" || t.length <= 2 || this._windowManager == null) return;
    let r = t[2];
    if (r === "credits") {
      HabboWebTools.openWebPageAndMinimizeClient(
        this._windowManager.getProperty(ExternalVariables.WEB_SHOP_RELATIVE_URL),
      );
    } else {
      HabboWebTools.openWebHabblet(r);
    }
  }
  dispose() {
    this._windowManager = null;
  }
};
