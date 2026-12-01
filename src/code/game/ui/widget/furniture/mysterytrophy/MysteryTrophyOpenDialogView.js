var MysteryTrophyOpenDialogView = class MysteryTrophyOpenDialogView {
  constructor(e) {
    this._widget = e;
    this._windowManager = e?.windowManager ?? null;
    this._assets = e?.assets ?? null;
  }
  static {
    __name(this, "MysteryTrophyOpenDialogView");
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
  open(e) {
    this._requestRoomObjectId = e;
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
    let e = this._assets.getAssetByName("mysterytrophy_xml")?.content;
    if (e != null) {
      this._window = this._windowManager.buildFromXML(e);
      this.addClickListener(MysteryTrophyOpenDialogView.ELEM_OK_BUTTON);
      this.addClickListener(MysteryTrophyOpenDialogView.ELEM_CANCEL);
      this.addClickListener(MysteryTrophyOpenDialogView.ELEM_CLOSE_BUTTON);
      this._window?.center();
    }
  }
  addClickListener(e) {
    this._window?.findChildByName(e)?.addEventListener(WindowMouseEvent.CLICK, this.onMouseClick);
  }
  onMouseClick = __name((e) => {
    switch (e.target?.name) {
      case MysteryTrophyOpenDialogView.ELEM_CLOSE_BUTTON:
      case MysteryTrophyOpenDialogView.ELEM_CANCEL:
        this.close();
        break;
      case MysteryTrophyOpenDialogView.ELEM_OK_BUTTON:
        this.connection?.send(
          new OpenMysteryTrophyMessageComposer(this._requestRoomObjectId, this.getTrophyInscription() ?? ""),
        );
        this.close();
        break;
    }
  }, "onMouseClick");
  getTrophyInscription() {
    return this._window?.findChildByName("input")?.text ?? null;
  }
  get connection() {
    return this._widget?.handler.container?.connection ?? null;
  }
};
