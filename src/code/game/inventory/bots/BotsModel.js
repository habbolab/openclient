var BotsModel = class {
  constructor(controller, windowManager, communication, assets, roomEngine, avatarRenderer) {
    this._controller = controller;
    this._communication = communication;
    this._assets = assets;
    this._roomEngine = roomEngine;
    this._roomEngine?.events.addEventListener?.(RoomEngineObjectEvent.PLACED, this.onObjectPlaced);
    this._view = new BotsView(this, windowManager, this._assets, this._roomEngine, avatarRenderer);
  }
  static {
    __name(this, "BotsModel");
  }
  _view;
  _items = new HabboMap();
  _isPlacing = false;
  _disposed = false;
  _isListInited = false;
  get disposed() {
    return this._disposed;
  }
  get controller() {
    if (this._controller == null) throw new Error("BotsModel has been disposed.");
    return this._controller;
  }
  get items() {
    return this._items;
  }
  get roomSession() {
    return this._controller?.roomSession ?? null;
  }
  isListInitialized() {
    return this._isListInited;
  }
  setListInitialized() {
    this._isListInited = true;
    this._view?.updateState();
  }
  dispose() {
    if (!this._disposed) {
      this._view?.dispose();
      this._view = null;
      this._roomEngine?.events.removeEventListener?.(RoomEngineObjectEvent.PLACED, this.onObjectPlaced);
      this._roomEngine = null;
      this._items.dispose();
      this._controller = null;
      this._assets = null;
      this._communication = null;
      this._disposed = true;
    }
  }
  requestInitialization() {
    this.requestInventory();
  }
  categorySwitch(categoryId) {
    if (categoryId === InventoryCategory.BOTS && this._controller?.isVisible) {
      this._controller.events.dispatchEvent?.(
        new FlashEvent(HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_BOTS),
      );
    }
  }
  getWindowContainer() {
    return this._view?.getWindowContainer() ?? null;
  }
  closingInventoryView() {
    if (this._view?.isVisible) {
      this.resetUnseenItems();
    }
  }
  subCategorySwitch(subCategoryId) {}
  updateView() {
    this._view?.update();
  }
  selectItemById(itemId) {
    this._view?.selectById(Number.parseInt(itemId, 10));
  }
  requestInventory() {
    this._communication?.connection.send(new GetBotInventoryComposer());
  }
  addItem(botData) {
    if (this._items.add(botData.id, botData)) {
      this._view?.addItem(botData);
    }
    this._view?.updateState();
  }
  updateItems(map) {
    let keys = map.getKeys();
    let currentKeys = this._items.getKeys();
    for (let key of currentKeys)
      if (!keys.includes(key)) {
        this._items.remove(key);
        this._view?.removeItem(key);
      }
    for (let key of keys)
      if (!currentKeys.includes(key)) {
        let value = map.getValue(key);
        if (value != null) {
          this._items.add(key, value);
          this._view?.addItem(value);
        }
      }
  }
  removeItem(botId) {
    this._items.remove(botId);
    this._view?.removeItem(botId);
    this._view?.updateState();
  }
  placeItemToRoom(botId, fromDrag = false) {
    let itemById = this.getItemById(botId);
    if (itemById == null || !this._controller?.roomSession?.areBotsAllowed) return false;
    if (this._controller.roomSession.isRoomOwner) {
      let objectId = itemById.id * -1;
      this._isPlacing =
        this._roomEngine?.initializeRoomObjectInsert(
          RoomObjectPlacementSource.INVENTORY,
          objectId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
          RoomObjectTypeEnum.OBJECT_TYPE_RENTABLE_BOT,
          itemById.figure,
        ) ?? false;
      this._controller.closeView();
      return this._isPlacing;
    }
    if (!fromDrag) {
      this._communication?.connection.send(new PlaceBotMessageComposer(itemById.id, 0, 0));
    }
    return true;
  }
  resetUnseenItems() {
    this._controller?.unseenItemTracker.resetCategory(UnseenItemCategoryEnum.BOT);
    this._controller?.updateUnseenItemCounts();
    this._view?.update();
  }
  isUnseen(botId) {
    return this._controller?.unseenItemTracker.isUnseen(UnseenItemCategoryEnum.BOT, botId) ?? false;
  }
  getItemById(botId) {
    return this._items.getValues().find((bot) => bot.id === botId) ?? null;
  }
  onObjectPlaced = __name((event) => {
    if (event instanceof FlashEvent && this._isPlacing && event.type === RoomEngineObjectEvent.PLACED) {
      this._controller?.showView();
      this._isPlacing = false;
    }
  }, "onObjectPlaced");
};
