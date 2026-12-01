var CraftingWidget = class CraftingWidget extends RoomWidgetBase {
  constructor(t, r, a) {
    super(t, r, a?.assets ?? null, null);
    this._roomUI = a;
    this._inventoryCtrl = new CraftingInventoryListController(this);
    this._recipeCtrl = new CraftingRecipeListController(this);
    this._mixerCtrl = new CraftingMixerController(this);
    this._infoCtrl = new CraftingInfoController(this);
    this._assets = a?.assets ?? null;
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
    let t = this.assets?.getAssetByName("craftingwidget_xml");
    let r = t != null ? (this.windowManager?.buildModalDialogFromXML(t.content) ?? null) : null;
    this._modal = r;
    let a = this._modal?.rootWindow;
    if (a == null) return;
    a.findChildByTag("close")?.addEventListener?.(WindowMouseEvent.CLICK, this.onClose);
    let o = a.findChildByName("itemgrid_products");
    this._itemTemplate = o?.getGridItemAt(0);
    if (this._itemTemplate) {
      o?.removeGridItem(this._itemTemplate);
    }
    a.procedure = this.onInput;
    a.center();
  }
  populateInventoryItems(t) {
    this._inventoryCtrl?.populateInventoryItems(t);
  }
  populateRecipeItems(t) {
    this._recipeCtrl?.populateRecipeItems(t);
  }
  setInfoState(t, ...r) {
    this._infoCtrl?.setState(t, ...r);
  }
  onInput = __name((t, r) => {
    if (t.type === WindowMouseEvent.DOWN && r.name === "header_button_close") {
      this.hide();
    }
  }, "onInput");
  onClose = __name((t) => {
    this.hide();
  }, "onClose");
  setInfoText(t) {
    let r = this.window?.findChildByName("header_mixer");
    if (r != null) {
      r.text = t;
    }
  }
  showWidget() {
    if (this.window == null) {
      this.createMainWindow();
      this.setInfoText("");
      this.setInfoState(CraftingInfoStateEnum.DEFAULT_VIEW);
    }
  }
  showCraftingCategories(t, r, a, s) {
    if (s == null) return;
    let o = [];
    for (let d of r) {
      let c = false;
      let f = s.getFloorItemDataByName(d);
      if (f == null && ((f = s.getWallItemDataByName(d)), (c = true), f == null)) continue;
      let l = new CraftingFurnitureItem(null, null, f);
      let b = this.handler.container?.inventory?.getNonRentedInventoryIds(InventoryCategory.FURNITURE, l.typeId, c);
      if (b != null && b.length > 0) {
        l.inventoryIds = b;
      }
      o.push(l);
    }
    this.populateInventoryItems(o);
    o = [];
    for (let d of t) {
      let c = s.getFloorItemDataByName(d.furnitureClassName);
      let f = s.getWallItemDataByName(d.furnitureClassName);
      if (c != null) {
        o.push(new CraftingFurnitureItem(d.recipeCode, d.productCode, c));
      } else {
        if (f != null) {
          o.push(new CraftingFurnitureItem(d.recipeCode, d.productCode, f));
        }
      }
    }
    this.populateRecipeItems(o);
  }
  showCraftableProduct(t) {
    this._infoCtrl?.setIconBitmapData();
    this._craftableProductItem = t;
    if (this._craftableProductItem != null) {
      this.setInfoText(this._craftableProductItem.furnitureData?.localizedName ?? "");
      this.handler.getCraftingRecipe(this._craftableProductItem.recipeCode, this._craftableProductItem.productCode);
    }
  }
  showCraftingRecipe(t) {
    this.showCraftableProductView();
    this._recipeCtrl?.showRecipe(this._craftableProductItem, t);
  }
  clearMixerItems() {
    this._mixerCtrl?.clearItems();
  }
  mixerContentChanged(t) {
    if (t.length > 0) {
      this.setInfoState(CraftingInfoStateEnum.STATE_WORKING);
      this.handler.getCraftingRecipesAvailable(t);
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
