var MysteryBoxContextMenuView = class extends FurnitureContextInfoView {
  static {
    __name(this, "MysteryBoxContextMenuView");
  }
  _isOwnerMode = false;
  constructor(unknownIHabboUiWidgetContextmenu1) {
    super(unknownIHabboUiWidgetContextmenu1);
  }
  updateWindow() {
    if (!(this._widget?.assets == null || this._widget.windowManager == null)) {
      if (this.constructor._isMinimized) {
        this.activeView = this.getMinimizedView();
        return;
      }
      if (this._window == null || this._window.disposed) {
        let content = this._widget.assets.getAssetByName("mysterybox_menu")?.content ?? null;
        if (
          content == null ||
          ((this._window = this._widget.windowManager.buildFromXML(content, 0)), this._window == null)
        )
          return;
        this._window.addEventListener(WindowMouseEvent.OVER, this.onMouseHoverEvent);
        this._window.addEventListener(WindowMouseEvent.OUT, this.onMouseHoverEvent);
        let childByName = this._window.findChildByName("minimize");
        childByName?.addEventListener(WindowMouseEvent.CLICK, this.onMinimize);
        childByName?.addEventListener(WindowMouseEvent.OVER, this.onMinimizeHover);
        childByName?.addEventListener(WindowMouseEvent.OUT, this.onMinimizeHover);
      }
      this._window.findChildByName("buttons").procedure = this.buttonEventProcBound;
      this._window.visible = false;
      this.activeView = this._window;
      this._isMouseOver = false;
      this.refreshOwnerMode();
    }
  }
  buttonEventProc(windowEvent, windowModel) {
    if (this.disposed || this._window?.disposed !== false) return;
    let shouldRemoveView = false;
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      if (windowModel.name === "button" && windowModel.parent?.name === "use") {
        this._widget?.showMysteryBoxOpenDialog(this._object);
      }
      shouldRemoveView = true;
    } else {
      super.buttonEventProc(windowEvent, windowModel);
    }
    if (shouldRemoveView) {
      this._widget?.removeView(this, false);
    }
  }
  set isOwnerMode(isOwnerMode) {
    this._isOwnerMode = isOwnerMode;
    this.refreshOwnerMode();
  }
  refreshOwnerMode() {
    if (this._window != null) {
      this._window.findChildByName("label").caption =
        `\${mysterybox.context.${this._isOwnerMode ? "owner" : "other"}.use}`;
    }
  }
};
