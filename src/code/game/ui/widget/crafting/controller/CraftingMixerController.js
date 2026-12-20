var CraftingMixerController = class CraftingMixerController extends CraftingGridControllerBase {
  static {
    __name(this, "CraftingMixerController");
  }
  static MAX_ITEMS = 10;
  _renderers = [];
  constructor(craftingWidget) {
    super(craftingWidget);
  }
  dispose() {
    this.returnItemsToInventory();
    super.dispose();
  }
  returnItemsToInventory() {
    for (let renderer of this._renderers) renderer?.returnItemToInventory();
    this._renderers.length = 0;
    this.container?.destroyGridItems();
    this._widget?.inventoryCtrl?.updateItemCounts();
  }
  clearItems() {
    this.returnItemsToInventory();
    this.container?.destroyGridItems();
  }
  canAdd() {
    return this._renderers.length < CraftingMixerController.MAX_ITEMS;
  }
  addItemToMixer(craftingFurnitureItem, inventoryId) {
    if (this.container == null || this._widget == null) return false;
    let itemTemplate = this.getItemTemplate();
    if (itemTemplate == null) return false;
    let craftingMixerItemRenderer = new CraftingMixerItemRenderer(
      craftingFurnitureItem,
      itemTemplate.clone(),
      this._widget,
    );
    craftingMixerItemRenderer.inventoryId = inventoryId;
    this.container.addGridItem(craftingMixerItemRenderer.window);
    this._renderers.push(craftingMixerItemRenderer);
    if (this._widget.inSecretRecipeMode) {
      this._widget.mixerContentChanged(this.collectSelectedFurnitureIds());
    }
    return true;
  }
  removeListItem(craftingMixerItemRenderer) {
    if (this.container == null || this._widget == null) return;
    let index = this._renderers.indexOf(craftingMixerItemRenderer);
    if (index < 0) return;
    let removedRenderer = this._renderers.splice(index, 1)[0] ?? null;
    if (removedRenderer?.window != null) {
      this.container.removeGridItem(removedRenderer.window);
      this.container.rebuildGridStructure();
    }
    removedRenderer?.returnItemToInventory();
    this._widget.inventoryCtrl.updateItemCounts();
    this._widget.mixerContentChanged(this.collectSelectedFurnitureIds());
  }
  collectSelectedFurnitureIds() {
    return this._renderers.map((renderer) => renderer.inventoryId);
  }
  get container() {
    return this.mainWindow?.findChildByName("itemgrid_mixer");
  }
};
