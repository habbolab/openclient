var CraftingMixerController = class CraftingMixerController extends CraftingGridControllerBase {
  static {
    __name(this, "CraftingMixerController");
  }
  static MAX_ITEMS = 10;
  _renderers = [];
  constructor(e) {
    super(e);
  }
  dispose() {
    this.returnItemsToInventory();
    super.dispose();
  }
  returnItemsToInventory() {
    for (let e of this._renderers) e?.returnItemToInventory();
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
  addItemToMixer(e, t) {
    if (this.container == null || this._widget == null) return false;
    let r = this.getItemTemplate();
    if (r == null) return false;
    let a = new CraftingMixerItemRenderer(e, r.clone(), this._widget);
    a.inventoryId = t;
    this.container.addGridItem(a.window);
    this._renderers.push(a);
    if (this._widget.inSecretRecipeMode) {
      this._widget.mixerContentChanged(this.collectSelectedFurnitureIds());
    }
    return true;
  }
  removeListItem(e) {
    if (this.container == null || this._widget == null) return;
    let t = this._renderers.indexOf(e);
    if (t < 0) return;
    let r = this._renderers.splice(t, 1)[0] ?? null;
    if (r?.window != null) {
      this.container.removeGridItem(r.window);
      this.container.rebuildGridStructure();
    }
    r?.returnItemToInventory();
    this._widget.inventoryCtrl.updateItemCounts();
    this._widget.mixerContentChanged(this.collectSelectedFurnitureIds());
  }
  collectSelectedFurnitureIds() {
    return this._renderers.map((e) => e.inventoryId);
  }
  get container() {
    return this.mainWindow?.findChildByName("itemgrid_mixer");
  }
};
