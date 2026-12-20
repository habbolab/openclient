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
    for (let item of this._items) item.dispose();
    this._items.length = 0;
    this.container?.destroyGridItems();
  }
  populateInventoryItems(items) {
    if (this.container == null) return;
    let itemTemplate = this.getItemTemplate();
    if (!(itemTemplate == null || this._widget == null)) {
      this.container.removeGridItems();
      for (let item of items) {
        let craftingInventoryItemRenderer = new CraftingInventoryItemRenderer(item, itemTemplate.clone(), this._widget);
        this.container.addGridItem(craftingInventoryItemRenderer.window);
        this._items.push(craftingInventoryItemRenderer);
      }
    }
  }
  updateItemCounts() {
    for (let item of this._items) item.updateItemCount();
  }
  get container() {
    return this.mainWindow?.findChildByName("itemgrid_inventory");
  }
};
