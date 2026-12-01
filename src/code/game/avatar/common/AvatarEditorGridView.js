var AvatarEditorGridView = class AvatarEditorGridView {
  static {
    __name(this, "AvatarEditorGridView");
  }
  static REMOVE_ITEM = "REMOVE_ITEM";
  static GET_MORE = "GET_MORE";
  static MAX_COLOR_LAYERS = 2;
  _view;
  _model = null;
  _partGrid;
  _paletteGrids;
  _categoryId = "";
  _notification;
  _title;
  constructor(e) {
    this._view = e;
    this._partGrid = this._view.findChildByName("thumbs");
    this._paletteGrids = [this._view.findChildByName("palette0"), this._view.findChildByName("palette1")];
    this._notification = this._view.findChildByName("content_notification");
    this._title = this._view.findChildByName("content_title");
    if (this._notification != null) {
      this._notification.visible = false;
    }
    if (this._title != null) {
      this._title.visible = false;
    }
  }
  dispose() {
    this._partGrid?.dispose();
    this._partGrid = null;
    for (let e of this._paletteGrids) e?.dispose();
    this._paletteGrids = [];
    this._model = null;
    this._view?.dispose();
    this._view = null;
    this._notification = null;
    this._title = null;
  }
  get window() {
    return this._view == null || this._view.disposed ? null : this._view;
  }
  initFromList(e, t) {
    let r = e.getCategoryData(t);
    if (!(r == null || this._view == null || this._partGrid == null)) {
      this._view.visible = true;
      this._model = e;
      this._categoryId = t;
      this._partGrid.removeGridItems();
      if (r.parts.length === 0) {
        if (this._title != null) {
          this._title.visible = true;
        }
        if (this._notification != null) {
          this._notification.visible = true;
        }
        this.showPalettes(0);
        return;
      }
      if (this._title != null) {
        this._title.visible = false;
      }
      if (this._notification != null) {
        this._notification.visible = false;
      }
      for (let a of this._paletteGrids) a?.removeGridItems();
      for (let a of r.parts) {
        if (a.view != null) {
          this._partGrid.addGridItem(a.view);
          a.view.addEventListener?.(WindowMouseEvent.CLICK, this.onGridItemClicked);
        }
        if (a.isSelected) {
          this.showPalettes(a.colorLayerCount);
        }
      }
      for (let a = 0; a < AvatarEditorGridView.MAX_COLOR_LAYERS; a++) {
        let s = r.getPalette(a);
        let o = this._paletteGrids[a];
        if (!(s == null || o == null))
          for (let d of s)
            if (d.view != null) {
              o.addGridItem(d.view);
              d.view.procedure = this.paletteEventProc;
            }
      }
    }
  }
  showPalettes(e) {
    let t = this._view?.findChildByName("palette0");
    let r = this._view?.findChildByName("palette1");
    if (t == null || r == null || this._partGrid == null) return;
    let a = this._partGrid.width;
    let s = Math.trunc((this._partGrid.width - 10) / 2);
    if (e <= 0) {
      t.visible = false;
      r.visible = false;
    } else {
      if (e === 1) {
        t.width = a;
        t.visible = true;
        r.visible = false;
      } else {
        t.width = s;
        r.width = s;
        r.x = t.right + 10;
        t.visible = true;
        r.visible = true;
      }
    }
  }
  onGridItemClicked = __name((e) => {
    if (this._partGrid == null || this._model == null) return;
    let t = e.window;
    let r;
    switch (e.target?.name) {
      case AvatarEditorGridView.REMOVE_ITEM:
        r = this._partGrid.getGridItemIndex(t);
        this._model.selectPart(this._categoryId, r);
        break;
      case AvatarEditorGridView.GET_MORE:
        this._model.controller.manager.catalog?.openCatalogPage(
          this._model.controller.manager.getProperty("catalog.clothes.page"),
        );
        break;
      default:
        r = this._partGrid.getGridItemIndex(t);
        this._model.selectPart(this._categoryId, r);
        break;
    }
  }, "onGridItemClicked");
  paletteEventProc = __name((e) => {
    if (e.type !== WindowMouseEvent.CLICK || this._model == null) return;
    let t = e.window;
    for (let r = 0; r < AvatarEditorGridView.MAX_COLOR_LAYERS; r++) {
      let s = this._paletteGrids[r]?.getGridItemIndex(t) ?? -1;
      if (s > -1) {
        this._model.selectColor(this._categoryId, s, r);
        return;
      }
    }
  }, "paletteEventProc");
};
