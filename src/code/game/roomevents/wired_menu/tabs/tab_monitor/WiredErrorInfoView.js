var WiredErrorInfoView = class {
  constructor(controller) {
    this._controller = controller;
    this._window = this._controller.windowManager.buildFromXML(
      this._controller.assets.getAssetByName("error_info_view_xml").content,
      1,
    );
    this.closeButton.addEventListener(WindowMouseEvent.CLICK, this.onWindowClose);
  }
  static {
    __name(this, "WiredErrorInfoView");
  }
  _disposed = false;
  _window;
  get disposed() {
    return this._disposed;
  }
  initialize(wiredErrorData) {
    this.errorName.text = wiredErrorData.errorName;
    this.typeIcon.assetUri = `icon_wired_${wiredErrorData.category.toLowerCase()}_png`;
    this.errorText.text = this._controller.localizationManager.getLocalization(
      `wiredmenu.error_info.${wiredErrorData.errorId}`,
    );
    this._window.height = this.contentsContainer.height + 48;
  }
  show() {
    this._window.x = Math.max(this._window.x, 0);
    this._window.y = Math.max(this._window.y, 0);
    if (this._window != null && this._window.parent == null) {
      let desktop = this._controller.windowManager.getDesktop(1);
      desktop?.addChild(this._window);
    }
    this._window.activate();
  }
  dispose() {
    if (!this._disposed) {
      this.hide();
      this._window?.dispose();
      this._window = null;
      this._controller = null;
      this._disposed = true;
    }
  }
  hide() {
    if (this._window != null && this._window.parent != null) {
      let desktop = this._controller.windowManager.getDesktop(1);
      desktop?.removeChild(this._window);
    }
  }
  onWindowClose = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      this.hide();
    }
  }, "onWindowClose");
  get closeButton() {
    return this._window.findChildByName("header_button_close");
  }
  get errorName() {
    return this._window.findChildByName("error_name");
  }
  get errorText() {
    return this._window.findChildByName("error_text");
  }
  get contentsContainer() {
    return this._window.findChildByName("contents");
  }
  get typeIcon() {
    return this._window.findChildByName("type_icon");
  }
};
