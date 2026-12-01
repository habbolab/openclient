var HabbiconCollectionTrayGroupView = class HabbiconCollectionTrayGroupView {
  constructor(e, t, r, a) {
    this._tileTemplate = t;
    this._controller = r;
    this._tileClickCallback = a;
    this._window = e.clone();
    this._baseHeight = Math.trunc(this._window.height);
    this._trayGroupGridHeight = Math.trunc(this.trayGroupGrid.height);
    this.removeClonedTileTemplate();
  }
  static {
    __name(this, "HabbiconCollectionTrayGroupView");
  }
  static BOTTOM_PADDING = 8;
  _window;
  _group = null;
  _tiles = [];
  _baseHeight;
  _trayGroupGridHeight;
  _disposed = false;
  initialize(e) {
    this._group = e;
    this.recycleTiles();
    this.trayGroupTitle.text = e.title;
    this._window.visible = true;
    for (let t of e.habbicons) {
      let r = HabbiconTileView.claim(this._tileTemplate);
      r.initialize(this._controller, t, this._tileClickCallback);
      this.trayGroupGrid.addGridItem(r.window);
      this._tiles.push(r);
    }
    this.resizeToContent();
  }
  refreshEntry(e) {
    if (e != null) {
      for (let t of this._tiles)
        if (t.item?.habbiconId === e.habbiconId) {
          t.refresh(e);
          return;
        }
    }
  }
  recycle() {
    if (!this._disposed) {
      if (this._window.parent != null) {
        this._window.parent.removeChild(this._window);
      }
      this.recycleTiles();
      this._group = null;
      this._window.visible = false;
      this.trayGroupGrid.height = this._trayGroupGridHeight;
      this._window.height = this._baseHeight;
    }
  }
  dispose() {
    if (!this._disposed) {
      this.recycle();
      this._window.dispose();
      this._window = null;
      this._tileTemplate = null;
      this._controller = null;
      this._tileClickCallback = null;
      this._group = null;
      this._tiles = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get window() {
    return this._window;
  }
  get group() {
    return this._group;
  }
  recycleTiles() {
    this.trayGroupGrid.removeGridItems();
    for (let e of this._tiles) HabbiconTileView.release(e);
    this._tiles.length = 0;
  }
  removeClonedTileTemplate() {
    let e = this.trayTileTemplate;
    if (e == null) return;
    let t = e.parent;
    if (t != null && "removeListItem" in t) {
      t.removeListItem(e);
    } else {
      if (t != null && "removeChild" in t) {
        t.removeChild(e);
      }
    }
    e.dispose();
  }
  resizeToContent() {
    this.trayGroupGrid.height = Math.max(this._trayGroupGridHeight, this.trayGroupGrid.scrollableRegion.height);
    this._window.height = Math.max(
      this._baseHeight,
      this.trayGroupGrid.y + this.trayGroupGrid.height + HabbiconCollectionTrayGroupView.BOTTOM_PADDING,
    );
    this._window.invalidate();
  }
  get trayGroupTitle() {
    return this._window.findChildByName("tray_group_title");
  }
  get trayGroupGrid() {
    return this._window.findChildByName("tray_group_grid");
  }
  get trayTileTemplate() {
    return this.trayGroupGrid.getGridItemByName("tray_tile_template");
  }
};
