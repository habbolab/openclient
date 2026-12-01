var AvatarEditorGridViewEffects = class {
  static {
    __name(this, "AvatarEditorGridViewEffects");
  }
  _view;
  _firstView = true;
  _model = null;
  _categoryId = "";
  _partGrid;
  _effectItems = [];
  _notification;
  _title;
  constructor(e) {
    this._view = e;
    this._partGrid = this._view.findChildByName("thumbs");
    this._notification = this._view.findChildByName("content_notification");
    this._title = this._view.findChildByName("content_title");
  }
  dispose() {
    this._partGrid?.dispose();
    this._partGrid = null;
    this._model = null;
    this._view?.dispose();
    this._view = null;
    this._notification = null;
    this._title = null;
    this._effectItems = [];
  }
  get window() {
    return this._view;
  }
  initFromList(e, t) {
    this._model = e;
    this._categoryId = t;
    if (this._view == null || this._partGrid == null) return;
    this._view.visible = true;
    let r = e.effects;
    this._partGrid.removeGridItems();
    this._effectItems = [];
    if (r.length === 0) {
      if (this._title != null) {
        this._title.visible = true;
      }
      if (this._notification != null) {
        this._notification.visible = true;
      }
    } else {
      if (this._notification != null) {
        this._notification.visible = false;
      }
      if (this._title != null) {
        this._title.visible = false;
      }
      let a = e.controller.manager;
      this.addGridItem(new AvatarEditorGridItemEffect(null, a.windowManager, a.assets));
      for (let s of r) this.addGridItem(new AvatarEditorGridItemEffect(s, a.windowManager, a.assets));
    }
    this.showPalettes(0);
    this._firstView = false;
  }
  showPalettes(e) {
    let t = this._view?.findChildByName("palette0");
    let r = this._view?.findChildByName("palette1");
    if (t != null) {
      t.visible = false;
    }
    if (r != null) {
      r.visible = false;
    }
  }
  updateSelection_(e, t) {
    if (e >= 0 && e < this._effectItems.length) {
      this._effectItems[e].selected = t;
    }
  }
  getGridIndex(e) {
    for (let t = 0; t < this._effectItems.length; t++) if (this._effectItems[t].effectType === e) return t;
    return -1;
  }
  addGridItem(e) {
    e.window.procedure = this.partEventProc;
    this._effectItems.push(e);
    this._partGrid?.addGridItem(e.window);
  }
  partEventProc = __name((e) => {
    if (e.type !== WindowMouseEvent.DOWN || this._partGrid == null || this._model == null) return;
    let t = this._partGrid.getGridItemIndex(e.window);
    this._model.selectPart(this._categoryId, t);
  }, "partEventProc");
};
