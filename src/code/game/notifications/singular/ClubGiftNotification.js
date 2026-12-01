var ClubGiftNotification = class ClubGiftNotification {
  static {
    __name(this, "ClubGiftNotification");
  }
  static TOOLBAR_EXTENSION_ID = "club_gift_notification";
  static LINK_COLOR_NORMAL = 16777215;
  static LINK_COLOR_HIGHLIGHT = 12247545;
  static ICON_STYLE_CLUB = 13;
  _window = null;
  _catalog;
  _toolbar;
  _linkText = null;
  _isCancelled = false;
  constructor(e, t, r, a, s) {
    if (t == null || r == null || a == null) {
      this._catalog = null;
      this._toolbar = null;
      return;
    }
    this._catalog = a;
    this._toolbar = s;
    let o = t.getAssetByName("club_gift_notification_xml");
    if (o == null || ((this._window = r.buildFromXML(xmlFactory(String(o.content ?? "")))), this._window == null))
      return;
    let d = this._window;
    d.procedure = this.eventHandler;
    this._toolbar?.extensionView?.attachExtension(ClubGiftNotification.TOOLBAR_EXTENSION_ID, d);
    this._linkText = d.findChildByName("cancel_link");
    let c = d.findChildByName("cancel_link_region");
    if (c != null) {
      c.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
      c.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
    }
    this.setClubIcon(ClubGiftNotification.ICON_STYLE_CLUB);
  }
  get visible() {
    return this._window?.visible ?? false;
  }
  get isCancelled() {
    return this._isCancelled;
  }
  dispose() {
    this._toolbar?.extensionView?.detachExtension(ClubGiftNotification.TOOLBAR_EXTENSION_ID);
    this._window?.dispose();
    this._window = null;
    this._catalog = null;
    this._toolbar = null;
  }
  eventHandler = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK)
      switch (t.name) {
        case "open_catalog_button":
          this._catalog?.openCatalogPage(CatalogPageName.CATALOG_PAGE_CLUB_GIFTS);
          this.dispose();
          break;
        case "cancel_link_region":
        case "cancel_link":
          this._isCancelled = true;
          this.dispose();
          return;
      }
  }, "eventHandler");
  onMouseOver = __name((e) => {
    if (this._linkText != null) {
      this._linkText.textColor = ClubGiftNotification.LINK_COLOR_HIGHLIGHT;
    }
  }, "onMouseOver");
  onMouseOut = __name((e) => {
    if (this._linkText != null) {
      this._linkText.textColor = ClubGiftNotification.LINK_COLOR_NORMAL;
    }
  }, "onMouseOut");
  setClubIcon(e) {
    let t = this._window?.findChildByName("club_icon");
    if (t != null) {
      t.style = e;
      t.invalidate();
    }
  }
};
