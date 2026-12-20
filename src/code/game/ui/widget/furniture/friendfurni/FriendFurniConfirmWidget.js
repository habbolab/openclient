var FriendFurniConfirmWidget = class extends RoomWidgetBase {
  static {
    __name(this, "FriendFurniConfirmWidget");
  }
  _stuffId = -1;
  _window = null;
  _otherLockedContainerHeight = -1;
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    this.confirmWidgetHandler.widget = this;
  }
  dispose() {
    this._stuffId = -1;
    this.destroyWindow();
    super.dispose();
  }
  get mainWindow() {
    return this._window;
  }
  open(stuffId, otherConfirmed) {
    if (this._window != null && this._window.visible && this._stuffId !== -1) {
      this.confirmWidgetHandler.sendLockConfirm(this._stuffId, false);
      this.destroyWindow();
    }
    this._stuffId = stuffId;
    this.createWindow();
    if (this._window != null) {
      if (otherConfirmed) {
        this._window.findChildByName("other_locked_container").height = this._otherLockedContainerHeight;
        this._window.findChildByName("message").visible = false;
      } else {
        this._window.findChildByName("other_locked_container").height = 0;
      }
      this.mainWindow.visible = true;
    }
  }
  close(stuffId) {
    if (stuffId === this._stuffId) {
      this.destroyWindow();
    }
  }
  otherConfirmed(stuffId) {
    if (this._window != null && stuffId === this._stuffId) {
      this._window.findChildByName("lock").assetUri = "${image.library.url}furniextras/locked_image.png";
      this._window.findChildByName("message").visible = true;
    }
  }
  get confirmWidgetHandler() {
    return this._handler;
  }
  createWindow() {
    if (this._window == null) {
      this._window = this.windowManager?.buildFromXML(this.assets?.getAssetByName("lock_confirm_xml")?.content);
      if (this._window != null) {
        this._window.procedure = this.windowProcedure;
        this._otherLockedContainerHeight = this._window.findChildByName("other_locked_container")?.height ?? 0;
        this._window.center();
      }
    }
  }
  destroyWindow() {
    this._window?.dispose();
    this._window = null;
  }
  windowProcedure = __name((windowEvent, windowModel) => {
    if (windowEvent.type === WindowMouseEvent.CLICK)
      switch (windowModel.name) {
        case "header_button_close":
        case "cancel_button":
          this.confirmWidgetHandler.sendLockConfirm(this._stuffId, false);
          this.destroyWindow();
          break;
        case "confirm_button":
          this.confirmWidgetHandler.sendLockConfirm(this._stuffId, true);
          this.destroyWindow();
          break;
      }
  }, "windowProcedure");
};
