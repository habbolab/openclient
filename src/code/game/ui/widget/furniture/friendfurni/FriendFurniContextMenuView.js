var FriendFurniContextMenuView = class extends FurnitureContextInfoView {
  static {
    __name(this, "FriendFurniContextMenuView");
  }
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
        let content = this._widget.assets.getAssetByName("friendfurni_menu")?.content ?? null;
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
    }
  }
  buttonEventProc(windowEvent, windowModel) {
    if (this.disposed || this._window?.disposed !== false) return;
    let shouldRemoveView = false;
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      if (windowModel.name === "button" && windowModel.parent?.name === "use") {
        this._widget?.handler.container?.connection?.send(new UseFurnitureMessageComposer(this._object?.getId() ?? 0));
      }
      shouldRemoveView = true;
    } else {
      super.buttonEventProc(windowEvent, windowModel);
    }
    if (shouldRemoveView) {
      this._widget?.removeView(this, false);
    }
  }
};
