var MonsterPlantSeedContextMenuView = class extends FurnitureContextInfoView {
  static {
    __name(this, "MonsterPlantSeedContextMenuView");
  }
  _objectCategory = 0;
  constructor(unknownIHabboUiWidgetContextmenu1) {
    super(unknownIHabboUiWidgetContextmenu1);
  }
  updateWindow() {
    if (!(this._widget?.assets == null || this._widget.windowManager == null)) {
      if (this.constructor._isMinimized) {
        this.activeView = this.getMinimizedView();
        return;
      }
      if (this._window == null) {
        let content = this._widget.assets.getAssetByName("monsterplant_seed_menu")?.content ?? null;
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
      this._window.findChildByName("furni_name").caption = "${furni.mnstr_seed.name}";
      this._window.findChildByName("buttons").procedure = this.buttonEventProcBound;
      this._window.visible = false;
      this.activeView = this._window;
      this._isMouseOver = false;
    }
  }
  buttonEventProc(windowEvent, windowModel) {
    if (this.disposed || this._window?.disposed !== false) return;
    let removeAfterClick = false;
    if (windowEvent.type === WindowMouseEvent.CLICK) {
      if (windowModel.name === "button" && windowModel.parent?.name === "use") {
        this._widget?.showPlantSeedConfirmationDialog(this._object);
      }
      removeAfterClick = true;
    } else {
      super.buttonEventProc(windowEvent, windowModel);
    }
    if (removeAfterClick) {
      this._widget?.removeView(this, false);
    }
  }
  set objectCategory(objectCategory) {
    this._objectCategory = objectCategory;
  }
};
