var EffectBoxOpenDialogView = class EffectBoxOpenDialogView {
  constructor(widget) {
    this._widget = widget;
    this._windowManager = widget?.windowManager ?? null;
    this._assets = widget?.assets ?? null;
  }
  static {
    __name(this, "EffectBoxOpenDialogView");
  }
  static ELEM_CLOSE_BUTTON = "header_button_close";
  static ELEM_CANCEL = "cancel";
  static ELEM_OK_BUTTON = "ok";
  _window = null;
  _disposed = false;
  _requestRoomObjectId = 0;
  _windowManager;
  _assets;
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this.disposed) {
      this._disposed = true;
      this._window?.dispose();
      this._window = null;
      this._assets = null;
      this._windowManager = null;
      this._widget = null;
    }
  }
  open(requestRoomObjectId) {
    this._requestRoomObjectId = requestRoomObjectId;
    this.setWindowContent();
    if (this._window != null) {
      this._window.visible = true;
    }
  }
  close() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  setWindowContent() {
    if (this._window != null || this._windowManager == null || this._assets == null) return;
    let content = this._assets.getAssetByName("effectbox_xml")?.content;
    if (content != null) {
      this._window = this._windowManager.buildFromXML(content);
      this.addClickListener(EffectBoxOpenDialogView.ELEM_OK_BUTTON);
      this.addClickListener(EffectBoxOpenDialogView.ELEM_CANCEL);
      this.addClickListener(EffectBoxOpenDialogView.ELEM_CLOSE_BUTTON);
      this._window?.center();
    }
  }
  addClickListener(elementName) {
    this._window?.findChildByName(elementName)?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
  }
  onMouseClick = __name((event) => {
    switch (event.target?.name) {
      case EffectBoxOpenDialogView.ELEM_CLOSE_BUTTON:
      case EffectBoxOpenDialogView.ELEM_CANCEL:
        this.close();
        break;
      case EffectBoxOpenDialogView.ELEM_OK_BUTTON:
        this.connection?.send(new UseFurnitureMessageComposer(this._requestRoomObjectId));
        this.close();
        break;
    }
  }, "onMouseClick");
  get connection() {
    return this._widget?.handler.container?.connection ?? null;
  }
};
