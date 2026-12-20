var PetsModel = class {
  constructor(controller, t, communication, assets, roomEngine) {
    this._controller = controller;
    this._communication = communication;
    this._assets = assets;
    this._roomEngine = roomEngine;
    this._roomEngine?.events.addEventListener?.(RoomEngineObjectEvent.PLACED, this.onObjectPlaced);
    this._view = new PetsView(this, t, this._assets, this._roomEngine);
  }
  static {
    __name(this, "PetsModel");
  }
  _view;
  _pets = new HabboMap();
  _isPlacing = false;
  _disposed = false;
  _isListInited = false;
  _petInventoryRequestPending = false;
  _petInventoryRefreshQueued = false;
  _holidayCreditValue = null;
  _pendingHolidayPetIds = new Set();
  _cachedPetRooms = new Map();
  get disposed() {
    return this._disposed;
  }
  get controller() {
    if (this._controller == null) throw new Error("PetsModel has been disposed.");
    return this._controller;
  }
  get pets() {
    return this._pets;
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
      this._pets.dispose();
      this._cachedPetRooms.clear();
      this._controller = null;
      this._assets = null;
      this._communication = null;
      this._disposed = true;
    }
  }
  requestInitialization() {
    this.requestPetInventory();
    this._communication?.connection.send(new GetPetHolidayCreditValueComposer());
  }
  categorySwitch(e) {
    if (e === InventoryCategory.PETS && this._controller?.isVisible) {
      this._controller.events.dispatchEvent?.(
        new FlashEvent(HabboInventoryTrackingEvent.HABBO_INVENTORY_TRACKING_EVENT_PETS),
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
  requestPetInventory() {
    if (this._petInventoryRequestPending) {
      this._petInventoryRefreshQueued = true;
      return;
    }
    let connection = this._communication?.connection;
    this._petInventoryRequestPending = connection?.send(new GetPetInventoryComposer()) ?? false;
  }
  addPet(petData) {
    this._cachedPetRooms.delete(petData.id);
    this.addOrUpdatePet(petData);
    if (this._petInventoryRequestPending) {
      this._petInventoryRefreshQueued = true;
    }
    this._view?.updateState();
    this._view?.update();
  }
  updatePets(map) {
    this._petInventoryRequestPending = false;
    if (this._petInventoryRefreshQueued) {
      this._petInventoryRefreshQueued = false;
      this.requestPetInventory();
      return;
    }
    for (let t of this._pets.getKeys())
      if (map.getValue(t) == null) {
        this._pets.remove(t);
        this._cachedPetRooms.delete(t);
        this._view?.removePet(t);
      }
    for (let t of map.getValues()) {
      if (t.room == null) {
        t.room = this.resolveCurrentRoom(t) ?? this._cachedPetRooms.get(t.id) ?? null;
      } else {
        this._cachedPetRooms.delete(t.id);
      }
      this.addOrUpdatePet(t);
    }
    this._controller?.setInventoryCategoryInit(InventoryCategory.PETS);
    this.setListInitialized();
    this._view?.update();
  }
  addOrUpdatePet(e) {
    if (this._pets.replace(e.id, e)) {
      this._view?.updatePet(e);
    } else {
      this._pets.add(e.id, e);
      this._view?.addPet(e);
    }
  }
  onPetRemovedFromInventory(event) {
    let value = this._pets.getValue(event);
    if (value != null) {
      let r = this.resolveCurrentRoom(value);
      if (r != null) {
        value.room = r;
        this._view?.update();
      }
    }
    this.requestPetInventory();
  }
  resolveCurrentRoom(e) {
    let roomSession = this.roomSession;
    if (roomSession == null || roomSession.userDataManager.getPetUserData(e.id) == null) return null;
    let r = { id: roomSession.roomId, name: "", description: "" };
    if (!roomSession.isRoomOwner && e.typeId === PetTypeEnum.MONSTERPLANT) {
      this._cachedPetRooms.set(e.id, r);
    }
    return r;
  }
  goToPetRoom(e) {
    let room = this._pets.getValue(e)?.room;
    if (room != null && this._controller != null) {
      this._controller.closeView();
      this._controller.goToRoom(room.id);
    }
  }
  get holidayCreditValue() {
    return this._holidayCreditValue;
  }
  setHolidayCreditValue(holidayCreditValue) {
    this._holidayCreditValue = holidayCreditValue;
    this._view?.update();
  }
  canSendToHoliday(e) {
    let value = this._pets.getValue(e);
    return (
      this._holidayCreditValue != null && value != null && value.room == null && !this._pendingHolidayPetIds.has(e)
    );
  }
  sendPetToHoliday(e) {
    if (!this.canSendToHoliday(e)) return;
    if (this._communication?.connection?.send(new SendPetToHolidayComposer(e))) {
      this._pendingHolidayPetIds.add(e);
      this._view?.update();
    }
  }
  onSendPetToHolidayResult(e, t) {
    if (this._pendingHolidayPetIds.delete(e)) {
      if (t) {
        this.removePet(e);
        if (this._petInventoryRequestPending) {
          this._petInventoryRefreshQueued = true;
        }
      } else {
        this._view?.showHolidayError();
        this._view?.update();
      }
    }
  }
  removePet(e) {
    this._pets.remove(e);
    this._cachedPetRooms.delete(e);
    this._view?.removePet(e);
    this._view?.updateState();
  }
  placePetToRoom(e, t = false) {
    let petById = this.getPetById(e);
    if (petById == null || petById.room != null || this._pendingHolidayPetIds.has(e)) return false;
    let a = null;
    if (petById.typeId === PetTypeEnum.MONSTERPLANT) {
      a = petById.level >= 7 ? "std" : `grw${petById.level}`;
    }
    if (this._controller?.roomSession?.isRoomOwner) {
      let s = petById.id * -1;
      this._isPlacing =
        this._roomEngine?.initializeRoomObjectInsert(
          RoomObjectPlacementSource.INVENTORY,
          s,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
          RoomObjectTypeEnum.OBJECT_TYPE_PET,
          petById.figureString,
          null,
          -1,
          -1,
          a,
        ) ?? false;
      this._controller.closeView();
      return this._isPlacing;
    }
    return this._controller?.roomSession?.arePetsAllowed
      ? (t || this._communication?.connection.send(new PlacePetMessageComposer(petById.id, 0, 0)), true)
      : false;
  }
  updatePetsAllowed() {
    this._view?.update();
  }
  resetUnseenItems() {
    this._controller?.unseenItemTracker.resetCategory(UnseenItemCategoryEnum.PET);
    this._controller?.updateUnseenItemCounts();
    this._view?.update();
  }
  isUnseen(e) {
    return this._controller?.unseenItemTracker.isUnseen(UnseenItemCategoryEnum.PET, e) ?? false;
  }
  removeUnseenFurniCounter(e) {
    let t = false;
    if (this.isUnseen(e)) {
      t = this._controller?.unseenItemTracker.removeUnseen(UnseenItemCategoryEnum.PET, e) ?? false;
      if (t) {
        this._controller?.unseenItemTracker.resetCategoryIfEmpty(UnseenItemCategoryEnum.PET);
      }
    }
    return t;
  }
  getPetById(e) {
    return this._pets.getValues().find((t) => t.id === e) ?? null;
  }
  onObjectPlaced = __name((e) => {
    if (e instanceof FlashEvent && this._isPlacing && e.type === RoomEngineObjectEvent.PLACED) {
      this._controller?.showView();
      this._isPlacing = false;
    }
  }, "onObjectPlaced");
};
