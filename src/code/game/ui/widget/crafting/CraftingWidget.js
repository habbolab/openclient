var CraftingWidget = class CraftingWidget extends RoomWidgetBase {
  constructor(roomWidgetHandler, windowManagerComponent, roomUI) {
    super(roomWidgetHandler, windowManagerComponent, roomUI?.assets ?? null, null);
    this._roomUI = roomUI;
    this._inventoryCtrl = new CraftingInventoryListController(this);
    this._recipeCtrl = new CraftingRecipeListController(this);
    this._mixerCtrl = new CraftingMixerController(this);
    this._infoCtrl = new CraftingInfoController(this);
    this._assets = roomUI?.assets ?? null;
    this.handler.widget = this;
  }
  static {
    __name(this, "CraftingWidget");
  }
  static MODE_NONE = 0;
  static MODE_SECRET_RECIPE = 1;
  static MODE_PUBLIC_RECIPE = 2;
  _craftableProductItem = null;
  _modal = null;
  _itemTemplate = null;
  _inventoryCtrl;
  _recipeCtrl;
  _mixerCtrl;
  _infoCtrl;
  _craftingMode = CraftingWidget.MODE_NONE;
  dispose() {
    if (!this.disposed) {
      this.hide();
      this._roomUI = null;
      this._inventoryCtrl?.dispose();
      this._inventoryCtrl = null;
      this._recipeCtrl?.dispose();
      this._recipeCtrl = null;
      this._mixerCtrl?.dispose();
      this._mixerCtrl = null;
      this._infoCtrl?.dispose();
      this._infoCtrl = null;
      this._itemTemplate?.dispose();
      this._itemTemplate = null;
      super.dispose();
    }
  }
  hide() {
    this.handler.removeInventoryUpdateEvent();
    this._mixerCtrl?.clearItems();
    this._inventoryCtrl?.clearItems();
    this._recipeCtrl?.clearItems();
    if (this.craftingInProgress) {
      this._infoCtrl?.cancelCrafting();
    }
    this._craftingMode = CraftingWidget.MODE_NONE;
    this._infoCtrl?.setIconBitmapData();
    this._modal?.dispose();
    this._modal = null;
  }
  createMainWindow() {
    if (this.window != null) return;
    let craftingwidgetXml = this.assets?.getAssetByName("craftingwidget_xml");
    let modalDialog =
      craftingwidgetXml != null
        ? (this.windowManager?.buildModalDialogFromXML(craftingwidgetXml.content) ?? null)
        : null;
    this._modal = modalDialog;
    let rootWindow = this._modal?.rootWindow;
    if (rootWindow == null) return;
    rootWindow.findChildByTag("close")?.addEventListener?.(WindowMouseEvent.CLICK, this.onClose);
    let itemgridProducts = rootWindow.findChildByName("itemgrid_products");
    this._itemTemplate = itemgridProducts?.getGridItemAt(0);
    if (this._itemTemplate) {
      itemgridProducts?.removeGridItem(this._itemTemplate);
    }
    rootWindow.procedure = this.onInput;
    rootWindow.center();
  }
  populateInventoryItems(items) {
    this._inventoryCtrl?.populateInventoryItems(items);
  }
  populateRecipeItems(items) {
    this._recipeCtrl?.populateRecipeItems(items);
  }
  setInfoState(state, ...args) {
    this._infoCtrl?.setState(state, ...args);
  }
  onInput = __name((event, target) => {
    if (event.type === WindowMouseEvent.DOWN && target.name === "header_button_close") {
      this.hide();
    }
  }, "onInput");
  onClose = __name((event) => {
    this.hide();
  }, "onClose");
  setInfoText(text) {
    let headerMixer = this.window?.findChildByName("header_mixer");
    if (headerMixer != null) {
      headerMixer.text = text;
    }
  }
  showWidget() {
    if (this.window == null) {
      this.createMainWindow();
      this.setInfoText("");
      this.setInfoState(CraftingInfoStateEnum.DEFAULT_VIEW);
    }
  }
  showCraftingCategories(recipes, furnitureClassNames, roomEngine, sessionDataManager) {
    if (sessionDataManager == null) return;
    let items = [];
    for (let furnitureClassName of furnitureClassNames) {
      let isWallItem = false;
      let furnitureData = sessionDataManager.getFloorItemDataByName(furnitureClassName);
      if (
        furnitureData == null &&
        ((furnitureData = sessionDataManager.getWallItemDataByName(furnitureClassName)),
        (isWallItem = true),
        furnitureData == null)
      )
        continue;
      let craftingFurnitureItem = new CraftingFurnitureItem(null, null, furnitureData);
      let nonRentedInventoryIds = this.handler.container?.inventory?.getNonRentedInventoryIds(
        InventoryCategory.FURNITURE,
        craftingFurnitureItem.typeId,
        isWallItem,
      );
      if (nonRentedInventoryIds != null && nonRentedInventoryIds.length > 0) {
        craftingFurnitureItem.inventoryIds = nonRentedInventoryIds;
      }
      items.push(craftingFurnitureItem);
    }
    this.populateInventoryItems(items);
    items = [];
    for (let recipe of recipes) {
      let floorItemDataByName = sessionDataManager.getFloorItemDataByName(recipe.furnitureClassName);
      let wallItemDataByName = sessionDataManager.getWallItemDataByName(recipe.furnitureClassName);
      if (floorItemDataByName != null) {
        items.push(new CraftingFurnitureItem(recipe.recipeCode, recipe.productCode, floorItemDataByName));
      } else {
        if (wallItemDataByName != null) {
          items.push(new CraftingFurnitureItem(recipe.recipeCode, recipe.productCode, wallItemDataByName));
        }
      }
    }
    this.populateRecipeItems(items);
  }
  showCraftableProduct(craftableProductItem) {
    this._infoCtrl?.setIconBitmapData();
    this._craftableProductItem = craftableProductItem;
    if (this._craftableProductItem != null) {
      this.setInfoText(this._craftableProductItem.furnitureData?.localizedName ?? "");
      this.handler.getCraftingRecipe(this._craftableProductItem.recipeCode, this._craftableProductItem.productCode);
    }
  }
  showCraftingRecipe(ingredients) {
    this.showCraftableProductView();
    this._recipeCtrl?.showRecipe(this._craftableProductItem, ingredients);
  }
  clearMixerItems() {
    this._mixerCtrl?.clearItems();
  }
  mixerContentChanged(inventoryIds) {
    if (inventoryIds.length > 0) {
      this.setInfoState(CraftingInfoStateEnum.STATE_WORKING);
      this.handler.getCraftingRecipesAvailable(inventoryIds);
    } else {
      this.setInfoState(CraftingInfoStateEnum.MIXER_EMPTY);
    }
  }
  showSecretRecipeView() {
    if (this._craftingMode !== CraftingWidget.MODE_SECRET_RECIPE) {
      this.clearMixerItems();
    }
    this._craftingMode = CraftingWidget.MODE_SECRET_RECIPE;
    this.setInfoText("");
    this.setInfoState(CraftingInfoStateEnum.MIXER_EMPTY);
  }
  showCraftableProductView() {
    if (this._craftingMode !== CraftingWidget.MODE_PUBLIC_RECIPE) {
      this.clearMixerItems();
    }
    this._craftingMode = CraftingWidget.MODE_PUBLIC_RECIPE;
    this.setInfoState(CraftingInfoStateEnum.RECIPE_EMPTY);
  }
  doCrafting() {
    switch (this._craftingMode) {
      case CraftingWidget.MODE_SECRET_RECIPE:
        this.handler.doCraftingWithMixer();
        break;
      case CraftingWidget.MODE_PUBLIC_RECIPE:
        this.handler.doCraftingWithRecipe();
        break;
    }
  }
  getSelectedIngredients() {
    return this._mixerCtrl?.collectSelectedFurnitureIds() ?? [];
  }
  get inSecretRecipeMode() {
    return this._craftingMode === CraftingWidget.MODE_SECRET_RECIPE;
  }
  get craftingInProgress() {
    return this.handler.craftingInProgress;
  }
  get inventoryDirty() {
    return this.handler.inventoryDirty;
  }
  get itemTemplate() {
    return this._itemTemplate;
  }
  get handler() {
    return this._handler;
  }
  get sessionDataManager() {
    return this.handler.container?.sessionDataManager ?? null;
  }
  get inventoryCtrl() {
    return this._inventoryCtrl;
  }
  get recipeCtrl() {
    return this._recipeCtrl;
  }
  get mixerCtrl() {
    return this._mixerCtrl;
  }
  get infoCtrl() {
    return this._infoCtrl;
  }
  get window() {
    return this._modal?.rootWindow;
  }
};
