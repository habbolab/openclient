var CraftingRecipeListController = class extends CraftingGridControllerBase {
  static {
    __name(this, "CraftingRecipeListController");
  }
  _recipeItem = null;
  _items = [];
  constructor(craftingWidget) {
    super(craftingWidget);
  }
  dispose() {
    this.clearItems();
    this._recipeItem = null;
    super.dispose();
  }
  clearItems() {
    for (let e of this._items) e.dispose();
    this._items.length = 0;
    this.container?.destroyGridItems();
  }
  populateRecipeItems(e) {
    if (this.container == null) return;
    let itemTemplate = this.getItemTemplate();
    if (!(itemTemplate == null || this._widget == null)) {
      this.container.removeGridItems();
      for (let r of e) {
        let craftingRecipeItemRenderer = new CraftingRecipeItemRenderer(r, itemTemplate.clone(), this._widget);
        this.container.addGridItem(craftingRecipeItemRenderer.window);
        this._items.push(craftingRecipeItemRenderer);
      }
    }
  }
  showRecipe(recipeItem, t) {
    if (this._widget == null) return;
    this._recipeItem = recipeItem;
    if (t == null) {
      this._widget.setInfoState(CraftingInfoStateEnum.RECIPE_INCOMPLETE);
      return;
    }
    this._widget.mixerCtrl.clearItems();
    let r = true;
    let a = [];
    for (let s of t) {
      let o = false;
      let d = this._widget.sessionDataManager?.getFloorItemDataByName(s.furnitureClassName) ?? null;
      if (
        d == null &&
        ((d = this._widget.sessionDataManager?.getWallItemDataByName(s.furnitureClassName) ?? null),
        (o = true),
        d == null)
      )
        return;
      let c = [
        ...(this._widget.handler.container?.inventory?.getNonRentedInventoryIds(InventoryCategory.FURNITURE, d.id, o) ??
          []),
      ];
      if (c.length < s.count) {
        r = false;
      }
      for (let i = 0; i < s.count; i += 1) {
        let craftingFurnitureItem = new CraftingFurnitureItem(null, null, d);
        let b = 0;
        if (c.length > 0) {
          b = c.shift() ?? 0;
        } else {
          if (a.indexOf(d.localizedName) === -1) {
            a.push(d.localizedName);
          }
        }
        this._widget.mixerCtrl.addItemToMixer(craftingFurnitureItem, b);
      }
    }
    if (r) {
      this._widget.setInfoState(CraftingInfoStateEnum.RECIPE_COMPLETE, this._recipeItem.furnitureData);
    } else {
      this._widget.setInfoState(CraftingInfoStateEnum.RECIPE_INCOMPLETE, this._recipeItem.furnitureData, a);
    }
  }
  get container() {
    return this.mainWindow?.findChildByName("itemgrid_products");
  }
};
