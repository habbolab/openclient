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
    for (let item of this._items) item.dispose();
    this._items.length = 0;
    this.container?.destroyGridItems();
  }
  populateRecipeItems(items) {
    if (this.container == null) return;
    let itemTemplate = this.getItemTemplate();
    if (!(itemTemplate == null || this._widget == null)) {
      this.container.removeGridItems();
      for (let item of items) {
        let craftingRecipeItemRenderer = new CraftingRecipeItemRenderer(item, itemTemplate.clone(), this._widget);
        this.container.addGridItem(craftingRecipeItemRenderer.window);
        this._items.push(craftingRecipeItemRenderer);
      }
    }
  }
  showRecipe(recipeItem, ingredients) {
    if (this._widget == null) return;
    this._recipeItem = recipeItem;
    if (ingredients == null) {
      this._widget.setInfoState(CraftingInfoStateEnum.RECIPE_INCOMPLETE);
      return;
    }
    this._widget.mixerCtrl.clearItems();
    let allAvailable = true;
    let missingNames = [];
    for (let ingredient of ingredients) {
      let isWallItem = false;
      let furnitureData =
        this._widget.sessionDataManager?.getFloorItemDataByName(ingredient.furnitureClassName) ?? null;
      if (
        furnitureData == null &&
        ((furnitureData =
          this._widget.sessionDataManager?.getWallItemDataByName(ingredient.furnitureClassName) ?? null),
        (isWallItem = true),
        furnitureData == null)
      )
        return;
      let inventoryIds = [
        ...(this._widget.handler.container?.inventory?.getNonRentedInventoryIds(
          InventoryCategory.FURNITURE,
          furnitureData.id,
          isWallItem,
        ) ?? []),
      ];
      if (inventoryIds.length < ingredient.count) {
        allAvailable = false;
      }
      for (let i = 0; i < ingredient.count; i += 1) {
        let craftingFurnitureItem = new CraftingFurnitureItem(null, null, furnitureData);
        let inventoryId = 0;
        if (inventoryIds.length > 0) {
          inventoryId = inventoryIds.shift() ?? 0;
        } else {
          if (missingNames.indexOf(furnitureData.localizedName) === -1) {
            missingNames.push(furnitureData.localizedName);
          }
        }
        this._widget.mixerCtrl.addItemToMixer(craftingFurnitureItem, inventoryId);
      }
    }
    if (allAvailable) {
      this._widget.setInfoState(CraftingInfoStateEnum.RECIPE_COMPLETE, this._recipeItem.furnitureData);
    } else {
      this._widget.setInfoState(CraftingInfoStateEnum.RECIPE_INCOMPLETE, this._recipeItem.furnitureData, missingNames);
    }
  }
  get container() {
    return this.mainWindow?.findChildByName("itemgrid_products");
  }
};
