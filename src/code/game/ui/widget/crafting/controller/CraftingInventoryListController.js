var CraftingInventoryListController = class extends CraftingGridControllerBase {
  static {
    __name(this, "CraftingInventoryListController");
  }
  _items = [];
  constructor(craftingWidget) {
    super(craftingWidget);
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
    let itemTemplate = this.getItemTemplate();
    if (!(itemTemplate == null || this._widget == null)) {
      this.container.removeGridItems();
      for (let r of e) {
        let craftingInventoryItemRenderer = new CraftingInventoryItemRenderer(r, itemTemplate.clone(), this._widget);
        this.container.addGridItem(craftingInventoryItemRenderer.window);
        this._items.push(craftingInventoryItemRenderer);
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
