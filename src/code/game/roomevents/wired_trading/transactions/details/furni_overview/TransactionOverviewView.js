var TransactionOverviewView = class TransactionOverviewView {
  constructor(parentController, window) {
    this._parentController = parentController;
    this._window = window;
    this._itemTemplate = this.itemGrid.removeGridItemAt(0);
  }
  static {
    __name(this, "TransactionOverviewView");
  }
  static ITEM_POOL_MAX_SIZE = 15;
  _recycledViews = [];
  _disposed = false;
  _itemTemplate;
  _shownViews = [];
  get disposed() {
    return this._disposed;
  }
  clear() {
    this.itemGrid.removeGridItems();
    for (let e of this._shownViews) this.recycleView(e);
    this._shownViews = [];
  }
  itemsInitialize(e, map, r, a) {
    this.clear();
    let s = [];
    if (e !== 0) {
      s.push(this.claimView(e, TransactionItemView.TYPE_COINS));
    }
    let o = 0;
    for (let d of map.getKeys()) {
      let value = map.getValue(d) ?? 0;
      let f = this.claimView(value, TransactionItemView.TYPE_FURNI, d);
      o += value;
      if (f != null) {
        s.push(f);
      }
    }
    if (a && o < r) {
      s.push(this.claimView(r - o, TransactionItemView.TYPE_INCOMPLETE_DATA));
    }
    this._shownViews = s;
    this.updateGrid();
  }
  updateGrid() {
    this.itemGrid.removeGridItems();
    for (let e of this._shownViews) this.itemGrid.addGridItem(e.window);
    this.emptyText.visible = this.itemGrid.numGridItems === 0;
  }
  dispose() {
    if (!this._disposed) {
      this._window = null;
      this._itemTemplate?.dispose();
      this._itemTemplate = null;
      for (let e of this._shownViews) this.recycleView(e);
      this._shownViews = [];
      for (let e of this._recycledViews) e.dispose();
      this._recycledViews = [];
      this._parentController = null;
      this._disposed = true;
    }
  }
  claimView(e, t, chestItemType = null) {
    let a =
      this._recycledViews.length > 0
        ? this._recycledViews.pop()
        : new TransactionItemView(this._itemTemplate, this._parentController);
    a.initialize(e, t, chestItemType);
    return a;
  }
  recycleView(transactionItemView) {
    if (this._recycledViews.length < TransactionOverviewView.ITEM_POOL_MAX_SIZE) {
      transactionItemView.recycle();
      this._recycledViews.push(transactionItemView);
    } else {
      transactionItemView.dispose();
    }
  }
  get itemGrid() {
    return this._window.findChildByName("item_grid");
  }
  get emptyText() {
    return this._window.findChildByName("empty_text");
  }
};
