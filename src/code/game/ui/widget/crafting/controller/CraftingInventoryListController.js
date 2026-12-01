var CraftingInventoryListController = class extends CraftingGridControllerBase {
  static {
    __name(this, "CraftingInventoryListController");
  }
  _items = [];
  constructor(e) {
    super(e);
  }
  dispose() {
    this.clearItems();
    super.dispose();
  }
  clearItems() {
    for (let e of this._items) e.dispose();
    this._items.length = 0;
    this.container?.destroyGridItems();
  }
  populateInventoryItems(e) {
    if (this.container == null) return;
    let t = this.getItemTemplate();
    if (!(t == null || this._widget == null)) {
      this.container.removeGridItems();
      for (let r of e) {
        let a = new CraftingInventoryItemRenderer(r, t.clone(), this._widget);
        this.container.addGridItem(a.window);
        this._items.push(a);
      }
    }
  }
  updateItemCounts() {
    for (let e of this._items) e.updateItemCount();
  }
  get container() {
    return this.mainWindow?.findChildByName("itemgrid_inventory");
  }
};
