var HabbiconCollectionTrayGroupView = class HabbiconCollectionTrayGroupView {
  constructor(windowTemplate, tileTemplate, controller, tileClickCallback) {
    this._tileTemplate = tileTemplate;
    this._controller = controller;
    this._tileClickCallback = tileClickCallback;
    this._window = windowTemplate.clone();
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
  initialize(group) {
    this._group = group;
    this.recycleTiles();
    this.trayGroupTitle.text = group.title;
    this._window.visible = true;
    for (let habbicon of group.habbicons) {
      let tileView = HabbiconTileView.claim(this._tileTemplate);
      tileView.initialize(this._controller, habbicon, this._tileClickCallback);
      this.trayGroupGrid.addGridItem(tileView.window);
      this._tiles.push(tileView);
    }
    this.resizeToContent();
  }
  refreshEntry(habbiconEntryModel) {
    if (habbiconEntryModel != null) {
      for (let tileView of this._tiles)
        if (tileView.item?.habbiconId === habbiconEntryModel.habbiconId) {
          tileView.refresh(habbiconEntryModel);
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
    for (let tileView of this._tiles) HabbiconTileView.release(tileView);
    this._tiles.length = 0;
  }
  removeClonedTileTemplate() {
    let trayTileTemplate = this.trayTileTemplate;
    if (trayTileTemplate == null) return;
    let parent = trayTileTemplate.parent;
    if (parent != null && "removeListItem" in parent) {
      parent.removeListItem(trayTileTemplate);
    } else {
      if (parent != null && "removeChild" in parent) {
        parent.removeChild(trayTileTemplate);
      }
    }
    trayTileTemplate.dispose();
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
