var SafetyLockedNotification = class SafetyLockedNotification {
  static {
    __name(this, "SafetyLockedNotification");
  }
  static TOOLBAR_EXTENSION_ID = "safety_locked_notification";
  static LINK_COLOR_NORMAL = 16777215;
  static LINK_COLOR_HIGHLIGHT = 12247545;
  _window = null;
  _catalog;
  _toolbar;
  _linkText = null;
  constructor(e, t, r, a, s) {
    if (t == null || r == null || a == null) {
      this._catalog = null;
      this._toolbar = null;
      return;
    }
    this._catalog = a;
    this._toolbar = s;
    let o = t.getAssetByName("safety_locked_notification_xml");
    if (o == null || ((this._window = r.buildFromXML(xmlFactory(String(o.content ?? "")))), this._window == null))
      return;
    let d = this._window;
    d.procedure = this.eventHandler;
    this._toolbar?.extensionView?.attachExtension(SafetyLockedNotification.TOOLBAR_EXTENSION_ID, d);
    this._linkText = d.findChildByName("unlock_link");
    let c = d.findChildByName("unlock_link_region");
    if (c != null) {
      c.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
      c.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    }
  }
  get visible() {
    return this._window?.visible ?? false;
  }
  dispose() {
    this._toolbar?.extensionView?.detachExtension(SafetyLockedNotification.TOOLBAR_EXTENSION_ID);
    this._window?.dispose();
    this._window = null;
    this._catalog = null;
    this._toolbar = null;
  }
  eventHandler = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK)
      switch (t.name) {
        case "unlock_link_region":
        case "unlock_link": {
          let r = this._toolbar?.getProperty("link.format.safetylock_unlock") ?? "";
          if (r.length > 0) {
            HabboWebTools.openWebPage(r, "habboMain");
          }
          return;
        }
      }
  }, "eventHandler");
  onMouseOver = __name((e) => {
    if (this._linkText != null) {
      this._linkText.textColor = SafetyLockedNotification.LINK_COLOR_HIGHLIGHT;
    }
  }, "onMouseOver");
  onMouseOut = __name((e) => {
    if (this._linkText != null) {
      this._linkText.textColor = SafetyLockedNotification.LINK_COLOR_NORMAL;
    }
  }, "onMouseOut");
};
