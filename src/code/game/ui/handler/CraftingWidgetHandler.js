var CraftingWidgetHandler = class {
  constructor(e) {
    this._roomDesktop = e;
  }
  static {
    __name(this, "CraftingWidgetHandler");
  }
  _disposed = false;
  _container = null;
  _widget = null;
  _messageEvents = null;
  _furniListInvalidateEvent = null;
  _craftingFurniId = -1;
  _waitingForCraftableProducts = false;
  _inventoryDirty = false;
  _craftingInProgress = false;
  _craftingRecipeProductData = null;
  _craftingRecipeCode = null;
  get disposed() {
    return this._disposed;
  }
  get type() {
    return RoomWidgetEnum.CRAFTING;
  }
  get roomDesktop() {
    return this._roomDesktop;
  }
  set roomDesktop(e) {
    this._roomDesktop = e;
  }
  set container(e) {
    this.removeMessageEvents();
    this._container = e;
    this.addMessageEvents();
    this._container?.inventory?.events?.addEventListener?.(
      HabboInventoryFurniListParsedEvent.FURNI_LIST_PARSED,
      this.onFurniListParsed,
    );
  }
  get container() {
    return this._container;
  }
  set widget(e) {
    this._widget = e;
  }
  dispose() {
    if (!this._disposed) {
      this.removeMessageEvents();
      this._widget = null;
      this._container = null;
      this._roomDesktop = null;
      this._craftingRecipeProductData = null;
      this._craftingRecipeCode = null;
      this._disposed = true;
    }
  }
  addMessageEvents() {
    if (this._container?.connection != null) {
      this._messageEvents = [
        new CraftableProductsMessageEvent(this.onCraftableProductsMessage),
        new CraftingRecipeMessageEvent(this.onCraftingRecipeMessage),
        new CraftingResultMessageEvent(this.onCraftingResultMessage),
        new CraftingRecipesAvailableMessageEvent(this.onCraftingRecipesAvailableMessage),
      ];
      for (let e of this._messageEvents) this._container.connection.addMessageEvent(e);
    }
  }
  removeMessageEvents() {
    if (this._container?.connection != null && this._messageEvents != null)
      for (let e of this._messageEvents) {
        this._container.connection.removeMessageEvent(e);
        e.dispose();
      }
    this.removeInventoryUpdateEvent();
    this._container?.inventory?.events?.removeEventListener?.(
      HabboInventoryFurniListParsedEvent.FURNI_LIST_PARSED,
      this.onFurniListParsed,
    );
    this._messageEvents = null;
  }
  initializeData() {
    if (!this._waitingForCraftableProducts) {
      this._waitingForCraftableProducts = true;
      if (this._container?.inventory?.checkCategoryInitilization(InventoryCategory.FURNITURE)) {
        this.getCraftableProducts();
      }
    }
  }
  onFurniListParsed = __name((e) => {
    let t = e;
    if (this._waitingForCraftableProducts && t?.category === InventoryCategory.FURNITURE) {
      this.getCraftableProducts();
    }
  }, "onFurniListParsed");
  getCraftableProducts() {
    this._container?.connection?.send(new GetCraftableProductsComposer(this._craftingFurniId));
  }
  onCraftableProductsMessage = __name((e) => {
    let r = e.getParser();
    this._waitingForCraftableProducts = false;
    if (this._widget != null) {
      if (!r.hasData()) {
        this._widget.hide();
        return;
      }
      this._widget.showWidget();
      this._widget.showCraftingCategories(
        r.recipeProductItems,
        r.usableInventoryFurniClasses,
        this._container?.roomEngine ?? null,
        this._container?.sessionDataManager ?? null,
      );
      this._inventoryDirty = false;
    }
  }, "onCraftableProductsMessage");
  getCraftingRecipe(e, t) {
    if (!(this._container?.sessionDataManager == null || e == null)) {
      this._craftingRecipeProductData = t != null ? this._container.sessionDataManager.getProductData(t) : null;
      this._craftingRecipeCode = e;
      this._container.connection?.send(new GetCraftingRecipeComposer(e));
    }
  }
  onCraftingRecipeMessage = __name((e) => {
    let t = e;
    this._widget?.showCraftingRecipe(t.getParser().ingredients);
  }, "onCraftingRecipeMessage");
  getCraftingRecipesAvailable(e) {
    this._container?.connection?.send(new GetCraftingRecipesAvailableComposer(this._craftingFurniId, e));
  }
  onCraftingRecipesAvailableMessage = __name((e) => {
    let r = e.getParser();
    this._widget?.infoCtrl?.craftingSecretRecipesAvailable(r.count, r.recipeComplete);
  }, "onCraftingRecipesAvailableMessage");
  doCraftingWithRecipe() {
    if (!(this._craftingRecipeProductData == null || this._craftingRecipeCode == null)) {
      this._widget?.infoCtrl?.setState(CraftingInfoStateEnum.STATE_WORKING);
      this.registerForFurniListInvalidate();
      this._container?.connection?.send(new CraftComposer(this._craftingFurniId, this._craftingRecipeCode));
    }
  }
  doCraftingWithMixer() {
    this._widget?.infoCtrl?.setState(CraftingInfoStateEnum.STATE_WORKING);
    let e = this._widget?.getSelectedIngredients() ?? [];
    this.registerForFurniListInvalidate();
    this._container?.connection?.send(new CraftSecretComposer(this._craftingFurniId, e));
  }
  onCraftingResultMessage = __name((e) => {
    let r = e.getParser();
    this._craftingInProgress = false;
    if (!r.success) {
      this._widget?.clearMixerItems();
      this._inventoryDirty = false;
      this.removeInventoryUpdateEvent();
      this._widget?.setInfoState(CraftingInfoStateEnum.MIXER_EMPTY);
      return;
    }
    this._widget?.clearMixerItems();
    let a = r.productData;
    if (a == null) return;
    let s = this._container?.sessionDataManager?.getFloorItemDataByName(a.furnitureClassName) ?? null;
    if (s != null) {
      this._widget?.setInfoState(CraftingInfoStateEnum.STATE_CRAFTING_RESULT_OK, s);
    }
  }, "onCraftingResultMessage");
  registerForFurniListInvalidate() {
    this._inventoryDirty = true;
    if (this._furniListInvalidateEvent == null && this._container?.connection != null) {
      this._furniListInvalidateEvent = new FurniListInvalidateEvent(this.onFurniListInvalidate);
      this._container.connection.addMessageEvent(this._furniListInvalidateEvent);
    }
  }
  onFurniListInvalidate = __name((e) => {
    this._container?.connection?.send(new RequestFurniInventoryComposer());
    this._container?.connection?.send(new GetCraftableProductsComposer(this._craftingFurniId));
    this.removeInventoryUpdateEvent();
  }, "onFurniListInvalidate");
  removeInventoryUpdateEvent() {
    if (this._furniListInvalidateEvent != null && this._container?.connection != null) {
      this._container.connection.removeMessageEvent(this._furniListInvalidateEvent);
      this._furniListInvalidateEvent = null;
    }
  }
  getWidgetMessages() {
    return [];
  }
  processWidgetMessage(e) {
    return null;
  }
  getProcessedEvents() {
    return [RoomEngineToWidgetEvent.REQUEST_OPEN_WIDGET, RoomEngineToWidgetEvent.REQUEST_CLOSE_WIDGET];
  }
  processEvent(e) {
    if (this._container?.roomEngine == null || this._widget == null) return;
    let t = e;
    if (t == null) return;
    let r = this._container.roomEngine.getRoomObject(t.roomId, t.objectId, t.category);
    switch (e.type) {
      case RoomEngineToWidgetEvent.REQUEST_OPEN_WIDGET:
        if (this._widget.window != null) return;
        if (r != null) {
          this._craftingFurniId = r.getId();
          this.initializeData();
        }
        break;
      case RoomEngineToWidgetEvent.REQUEST_CLOSE_WIDGET:
        this._craftingFurniId = -1;
        this._widget.hide();
        break;
    }
  }
  get isOwner() {
    let e = this._container?.roomEngine?.activeRoomId ?? 0;
    let t =
      this._container?.roomEngine?.getRoomObject(
        e,
        this._craftingFurniId,
        RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE,
      ) ?? null;
    return t != null && !!this._container?.isOwnerOfFurniture(t);
  }
  get craftingInProgress() {
    return this._craftingInProgress;
  }
  set craftingInProgress(e) {
    this._craftingInProgress = e;
  }
  get inventoryDirty() {
    return this._inventoryDirty;
  }
  update() {}
};
