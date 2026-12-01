var BotsModel = class {
  constructor(e, t, r, a, s, o) {
    this._controller = e;
    this._communication = r;
    this._assets = a;
    this._roomEngine = s;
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
  addItem(e) {
    if (this._items.add(e.id, e)) {
      this._view?.addItem(e);
    }
    this._view?.updateState();
  }
  updateItems(e) {
    let t = e.getKeys();
    let r = this._items.getKeys();
    for (let a of r)
      if (!t.includes(a)) {
        this._items.remove(a);
        this._view?.removeItem(a);
      }
    for (let a of t)
      if (!r.includes(a)) {
        let s = e.getValue(a);
        if (s != null) {
          this._items.add(a, s);
          this._view?.addItem(s);
        }
      }
  }
  removeItem(e) {
    this._items.remove(e);
    this._view?.removeItem(e);
    this._view?.updateState();
  }
  placeItemToRoom(e, t = false) {
    let r = this.getItemById(e);
    if (r == null || !this._controller?.roomSession?.areBotsAllowed) return false;
    if (this._controller.roomSession.isRoomOwner) {
      let a = r.id * -1;
      this._isPlacing =
        this._roomEngine?.initializeRoomObjectInsert(
          RoomObjectPlacementSource.INVENTORY,
          a,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
          RoomObjectTypeEnum.OBJECT_TYPE_RENTABLE_BOT,
          r.figure,
        ) ?? false;
      this._controller.closeView();
      return this._isPlacing;
    }
    if (!t) {
      this._communication?.connection.send(new PlaceBotMessageComposer(r.id, 0, 0));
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
