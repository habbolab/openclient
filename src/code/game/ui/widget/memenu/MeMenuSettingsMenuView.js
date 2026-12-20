var MeMenuSettingsMenuView = class {
  static {
    __name(this, "MeMenuSettingsMenuView");
  }
  _widget = null;
  _window = null;
  init(widget, windowName) {
    this._widget = widget;
    this.createWindow(windowName);
  }
  dispose() {
    this._widget = null;
    this._window?.dispose();
    this._window = null;
  }
  get window() {
    return this._window;
  }
  updateUnseenItemCount(elementType, count) {}
  createWindow(windowName) {
    let memenuSettingsMenu = this._widget?.assets?.getAssetByName("memenu_settings_menu");
    if (memenuSettingsMenu != null) {
      this._window = this._widget?.windowManager?.buildFromXML(memenuSettingsMenu.content);
    }
    if (this._window == null) throw new Error("Failed to construct settings window from XML!");
    this._window.name = windowName;
    this._window.procedure = this.eventHandler;
    if (!ExternalInterface.available || this._widget?.config?.getProperty("has.identity") !== "1")
      this._window.findChildByName("character_settings")?.disable();
    else {
      let identityText = this._window.findChildByName("identity_text");
      if (identityText != null) {
        identityText.visible = false;
      }
    }
  }
  eventHandler = __name((event, target) => {
    if (event.type === WindowMouseEvent.CLICK)
      switch (target.name) {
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
