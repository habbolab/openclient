var HotLooksView = class {
  static {
    __name(this, "HotLooksView");
  }
  _window = null;
  _model;
  _hotLooksGrid = null;
  constructor(model) {
    this._model = model;
  }
  init() {
    this._hotLooksGrid?.removeGridItems();
    if (this._window == null) {
      this._window = this._model?.controller.view.getCategoryContainer(AvatarEditorFigureCategory.HOTLOOKS);
      this._hotLooksGrid = this._window?.findChildByName("hotlooks");
      if (this._window != null) {
        this._window.visible = false;
      }
    }
    this.update();
  }
  dispose() {
    this._hotLooksGrid?.removeGridItems();
    this._hotLooksGrid = null;
    this._window = null;
    this._model = null;
  }
  update() {
    this._hotLooksGrid?.removeGridItems();
    for (let hotLook of this._model?.hotLooks ?? []) {
      let window = hotLook.view.window;
      window.procedure = this.hotLooksEventProc;
      this._hotLooksGrid?.addGridItem(window);
    }
  }
  getWindowContainer() {
    return this._window;
  }
  switchCategory(categoryId) {}
  showPalettes(categoryId, paletteIndex) {}
  reset() {}
  hotLooksEventProc = __name((event, target = null) => {
    target ??= event.target;
    if (event.type !== WindowMouseEvent.CLICK || target == null) return;
    let gridItemIndex = this._hotLooksGrid?.getGridItemIndex(target.parent ?? target) ?? -1;
    if (gridItemIndex >= 0) {
      this._model?.selectHotLook(gridItemIndex);
    }
  }, "hotLooksEventProc");
};
