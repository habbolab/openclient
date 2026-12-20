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
  constructor(numGifts, assetLibraryCollection, windowManagerComponent, catalog, toolbar) {
    if (assetLibraryCollection == null || windowManagerComponent == null || catalog == null) {
      this._catalog = null;
      this._toolbar = null;
      return;
    }
    this._catalog = catalog;
    this._toolbar = toolbar;
    let clubGiftNotificationXml = assetLibraryCollection.getAssetByName("club_gift_notification_xml");
    if (
      clubGiftNotificationXml == null ||
      ((this._window = windowManagerComponent.buildFromXML(xmlFactory(String(clubGiftNotificationXml.content ?? "")))),
      this._window == null)
    )
      return;
    let window = this._window;
    window.procedure = this.eventHandler;
    this._toolbar?.extensionView?.attachExtension(ClubGiftNotification.TOOLBAR_EXTENSION_ID, window);
    this._linkText = window.findChildByName("cancel_link");
    let cancelLinkRegion = window.findChildByName("cancel_link_region");
    if (cancelLinkRegion != null) {
      cancelLinkRegion.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
      cancelLinkRegion.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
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
  eventHandler = __name((event, window) => {
    if (event.type === WindowMouseEvent.CLICK)
      switch (window.name) {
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
  onMouseOver = __name((event) => {
    if (this._linkText != null) {
      this._linkText.textColor = ClubGiftNotification.LINK_COLOR_HIGHLIGHT;
    }
  }, "onMouseOver");
  onMouseOut = __name((event) => {
    if (this._linkText != null) {
      this._linkText.textColor = ClubGiftNotification.LINK_COLOR_NORMAL;
    }
  }, "onMouseOut");
  setClubIcon(iconStyle) {
    let clubIcon = this._window?.findChildByName("club_icon");
    if (clubIcon != null) {
      clubIcon.style = iconStyle;
      clubIcon.invalidate();
    }
  }
};
