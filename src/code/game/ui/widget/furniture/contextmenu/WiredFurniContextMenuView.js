var WiredFurniContextMenuView = class extends FurnitureContextInfoView {
  static {
    __name(this, "WiredFurniContextMenuView");
  }
  _contents = null;
  initialize(e, t, r, a = null, s = "") {
    if (this._contents == null) {
      if (this._widget == null) return;
      this._contents = new WiredContextMenuContents(this._widget);
      this._window = this._contents.window;
      this._window.addEventListener(WindowMouseEvent.OVER, this.onMouseHoverEvent);
      this._window.addEventListener(WindowMouseEvent.OUT, this.onMouseHoverEvent);
    }
    this._contents.initialize(e, t, r, a, s);
    this._fadeAfterDelay = false;
  }
  updateWindow() {
    this.activeView = this._window;
  }
  hide(e) {
    super.hide(false);
    this._contents?.clear();
  }
  dispose() {
    if (!this.disposed) {
      this._window?.removeEventListener(WindowMouseEvent.OVER, this.onMouseHoverEvent);
      this._window?.removeEventListener(WindowMouseEvent.OUT, this.onMouseHoverEvent);
      this._contents?.dispose();
      this._contents = null;
      this._window = null;
      super.dispose();
    }
  }
};
