var BotsModel = class {
  constructor(controller, t, communication, assets, roomEngine, o) {
    this._controller = controller;
    this._communication = communication;
    this._assets = assets;
    this._roomEngine = roomEngine;
    this._roomEngine?.events.addEventListener?.(RoomEngineObjectEvent.PLACED, this.onObjectPlaced);
    this._view = new BotsView(this, t, this._assets, this._roomEngine, o);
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
  categorySwitch(e) {
    if (e === InventoryCategory.BOTS && this._controller?.isVisible) {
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
  subCategorySwitch(e) {}
  updateView() {
    this._view?.update();
  }
  selectItemById(e) {
    this._view?.selectById(Number.parseInt(e, 10));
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
    let keys2 = this._items.getKeys();
    for (let a of keys2)
      if (!keys.includes(a)) {
        this._items.remove(a);
        this._view?.removeItem(a);
      }
    for (let a of keys)
      if (!keys2.includes(a)) {
        let value = map.getValue(a);
        if (value != null) {
          this._items.add(a, value);
          this._view?.addItem(value);
        }
      }
  }
  removeItem(e) {
    this._items.remove(e);
    this._view?.removeItem(e);
    this._view?.updateState();
  }
  placeItemToRoom(e, t = false) {
    let itemById = this.getItemById(e);
    if (itemById == null || !this._controller?.roomSession?.areBotsAllowed) return false;
    if (this._controller.roomSession.isRoomOwner) {
      let a = itemById.id * -1;
      this._isPlacing =
        this._roomEngine?.initializeRoomObjectInsert(
          RoomObjectPlacementSource.INVENTORY,
          a,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
          RoomObjectTypeEnum.OBJECT_TYPE_RENTABLE_BOT,
          itemById.figure,
        ) ?? false;
      this._controller.closeView();
      return this._isPlacing;
    }
    if (!t) {
      this._communication?.connection.send(new PlaceBotMessageComposer(itemById.id, 0, 0));
    }
    return true;
  }
  resetUnseenItems() {
    this._controller?.unseenItemTracker.resetCategory(UnseenItemCategoryEnum.BOT);
    this._controller?.updateUnseenItemCounts();
    this._view?.update();
  }
  isUnseen(e) {
    return this._controller?.unseenItemTracker.isUnseen(UnseenItemCategoryEnum.BOT, e) ?? false;
  }
  getItemById(e) {
    return this._items.getValues().find((t) => t.id === e) ?? null;
  }
  onObjectPlaced = __name((e) => {
    if (e instanceof FlashEvent && this._isPlacing && e.type === RoomEngineObjectEvent.PLACED) {
      this._controller?.showView();
      this._isPlacing = false;
    }
  }, "onObjectPlaced");
};
