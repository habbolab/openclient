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
    for (let view of this._shownViews) this.recycleView(view);
    this._shownViews = [];
  }
  itemsInitialize(coinsCount, map, furniCount, isIncompleteData) {
    this.clear();
    let views = [];
    if (coinsCount !== 0) {
      views.push(this.claimView(coinsCount, TransactionItemView.TYPE_COINS));
    }
    let furniTotal = 0;
    for (let chestItemType of map.getKeys()) {
      let value = map.getValue(chestItemType) ?? 0;
      let view = this.claimView(value, TransactionItemView.TYPE_FURNI, chestItemType);
      furniTotal += value;
      if (view != null) {
        views.push(view);
      }
    }
    if (isIncompleteData && furniTotal < furniCount) {
      views.push(this.claimView(furniCount - furniTotal, TransactionItemView.TYPE_INCOMPLETE_DATA));
    }
    this._shownViews = views;
    this.updateGrid();
  }
  updateGrid() {
    this.itemGrid.removeGridItems();
    for (let view of this._shownViews) this.itemGrid.addGridItem(view.window);
    this.emptyText.visible = this.itemGrid.numGridItems === 0;
  }
  dispose() {
    if (!this._disposed) {
      this._window = null;
      this._itemTemplate?.dispose();
      this._itemTemplate = null;
      for (let view of this._shownViews) this.recycleView(view);
      this._shownViews = [];
      for (let view of this._recycledViews) view.dispose();
      this._recycledViews = [];
      this._parentController = null;
      this._disposed = true;
    }
  }
  claimView(count, type, chestItemType = null) {
    let view =
      this._recycledViews.length > 0
        ? this._recycledViews.pop()
        : new TransactionItemView(this._itemTemplate, this._parentController);
    view.initialize(count, type, chestItemType);
    return view;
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
