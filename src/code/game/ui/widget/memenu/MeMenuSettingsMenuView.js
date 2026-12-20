var MeMenuSettingsMenuView = class {
  static {
    __name(this, "MeMenuSettingsMenuView");
  }
  _widget = null;
  _window = null;
  init(widget, t) {
    this._widget = widget;
    this.createWindow(t);
  }
  dispose() {
    this._widget = null;
    this._window?.dispose();
    this._window = null;
  }
  get window() {
    return this._window;
  }
  updateUnseenItemCount(e, t) {}
  createWindow(e) {
    let assetByName = this._widget?.assets?.getAssetByName("memenu_settings_menu");
    if (assetByName != null) {
      this._window = this._widget?.windowManager?.buildFromXML(assetByName.content);
    }
    if (this._window == null) throw new Error("Failed to construct settings window from XML!");
    this._window.name = e;
    this._window.procedure = this.eventHandler;
    if (!ExternalInterface.available || this._widget?.config?.getProperty("has.identity") !== "1")
      this._window.findChildByName("character_settings")?.disable();
    else {
      let childByName = this._window.findChildByName("identity_text");
      if (childByName != null) {
        childByName.visible = false;
      }
    }
  }
  eventHandler = __name((e, t) => {
    if (e.type === WindowMouseEvent.CLICK)
      switch (t.name) {
        case "character_settings":
          HabboWebTools.openAvatars();
          this._widget?.hide();
          break;
        case "sound_settings":
          this._widget?.changeView(MeMenuWidget.SOUND_SETTINGS_VIEW);
          break;
        case "back":
          this._widget?.changeView(MeMenuWidget.MAIN_VIEW);
          break;
        default:
          break;
      }
  }, "eventHandler");
};
