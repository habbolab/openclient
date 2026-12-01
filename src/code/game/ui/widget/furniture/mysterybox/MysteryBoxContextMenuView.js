var MysteryBoxContextMenuView = class extends FurnitureContextInfoView {
  static {
    __name(this, "MysteryBoxContextMenuView");
  }
  _isOwnerMode = false;
  constructor(e) {
    super(e);
  }
  updateWindow() {
    if (!(this._widget?.assets == null || this._widget.windowManager == null)) {
      if (this.constructor._isMinimized) {
        this.activeView = this.getMinimizedView();
        return;
      }
      if (this._window == null || this._window.disposed) {
        let e = this._widget.assets.getAssetByName("mysterybox_menu")?.content ?? null;
        if (e == null || ((this._window = this._widget.windowManager.buildFromXML(e, 0)), this._window == null)) return;
        this._window.addEventListener(WindowMouseEvent.OVER, this.onMouseHoverEvent);
        this._window.addEventListener(WindowMouseEvent.OUT, this.onMouseHoverEvent);
        let t = this._window.findChildByName("minimize");
        t?.addEventListener(WindowMouseEvent.CLICK, this.onMinimize);
        t?.addEventListener(WindowMouseEvent.OVER, this.onMinimizeHover);
        t?.addEventListener(WindowMouseEvent.OUT, this.onMinimizeHover);
      }
      this._window.findChildByName("buttons").procedure = this.buttonEventProcBound;
      this._window.visible = false;
      this.activeView = this._window;
      this._isMouseOver = false;
      this.refreshOwnerMode();
    }
  }
  buttonEventProc(e, t) {
    if (this.disposed || this._window?.disposed !== false) return;
    let r = false;
    if (e.type === WindowMouseEvent.CLICK) {
      if (t.name === "button" && t.parent?.name === "use") {
        this._widget?.showMysteryBoxOpenDialog(this._object);
      }
      r = true;
    } else {
      super.buttonEventProc(e, t);
    }
    if (r) {
      this._widget?.removeView(this, false);
    }
  }
  set isOwnerMode(e) {
    this._isOwnerMode = e;
    this.refreshOwnerMode();
  }
  refreshOwnerMode() {
    if (this._window != null) {
      this._window.findChildByName("label").caption =
        `\${mysterybox.context.${this._isOwnerMode ? "owner" : "other"}.use}`;
    }
  }
};
