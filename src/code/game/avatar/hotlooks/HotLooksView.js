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
    for (let e of this._model?.hotLooks ?? []) {
      let window = e.view.window;
      window.procedure = this.hotLooksEventProc;
      this._hotLooksGrid?.addGridItem(window);
    }
  }
  getWindowContainer() {
    return this._window;
  }
  switchCategory(e) {}
  showPalettes(e, t) {}
  reset() {}
  hotLooksEventProc = __name((e, t = null) => {
    t ??= e.target;
    if (e.type !== WindowMouseEvent.CLICK || t == null) return;
    let gridItemIndex = this._hotLooksGrid?.getGridItemIndex(t.parent ?? t) ?? -1;
    if (gridItemIndex >= 0) {
      this._model?.selectHotLook(gridItemIndex);
    }
  }, "hotLooksEventProc");
};
