var HotLooksView = class {
  static {
    __name(this, "HotLooksView");
  }
  _window = null;
  _model;
  _hotLooksGrid = null;
  constructor(e) {
    this._model = e;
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
      let t = e.view.window;
      t.procedure = this.hotLooksEventProc;
      this._hotLooksGrid?.addGridItem(t);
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
    let r = this._hotLooksGrid?.getGridItemIndex(t.parent ?? t) ?? -1;
    if (r >= 0) {
      this._model?.selectHotLook(r);
    }
  }, "hotLooksEventProc");
};
