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
  constructor(userId, assetLibraryCollection, windowManagerComponent, catalog, toolbar) {
    if (assetLibraryCollection == null || windowManagerComponent == null || catalog == null) {
      this._catalog = null;
      this._toolbar = null;
      return;
    }
    this._catalog = catalog;
    this._toolbar = toolbar;
    let safetyLockedNotificationXml = assetLibraryCollection.getAssetByName("safety_locked_notification_xml");
    if (
      safetyLockedNotificationXml == null ||
      ((this._window = windowManagerComponent.buildFromXML(
        xmlFactory(String(safetyLockedNotificationXml.content ?? "")),
      )),
      this._window == null)
    )
      return;
    let window = this._window;
    window.procedure = this.eventHandler;
    this._toolbar?.extensionView?.attachExtension(SafetyLockedNotification.TOOLBAR_EXTENSION_ID, window);
    this._linkText = window.findChildByName("unlock_link");
    let unlockLinkRegion = window.findChildByName("unlock_link_region");
    if (unlockLinkRegion != null) {
      unlockLinkRegion.addEventListener(WindowMouseEvent.OVER, this.onMouseOver);
      unlockLinkRegion.addEventListener(WindowMouseEvent.OUT, this.onMouseOut);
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
  eventHandler = __name((event, window) => {
    if (event.type === WindowMouseEvent.CLICK)
      switch (window.name) {
        case "unlock_link_region":
        case "unlock_link": {
          let property = this._toolbar?.getProperty("link.format.safetylock_unlock") ?? "";
          if (property.length > 0) {
            HabboWebTools.openWebPage(property, "habboMain");
          }
          return;
        }
      }
  }, "eventHandler");
  onMouseOver = __name((event) => {
    if (this._linkText != null) {
      this._linkText.textColor = SafetyLockedNotification.LINK_COLOR_HIGHLIGHT;
    }
  }, "onMouseOver");
  onMouseOut = __name((event) => {
    if (this._linkText != null) {
      this._linkText.textColor = SafetyLockedNotification.LINK_COLOR_NORMAL;
    }
  }, "onMouseOut");
};
