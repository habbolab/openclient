var PetsModel = class {
  constructor(controller, windowManager, communication, assets, roomEngine) {
    this._controller = controller;
    this._communication = communication;
    this._assets = assets;
    this._roomEngine = roomEngine;
    this._roomEngine?.events.addEventListener?.(RoomEngineObjectEvent.PLACED, this.onObjectPlaced);
    this._view = new PetsView(this, windowManager, this._assets, this._roomEngine);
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
  categorySwitch(category) {
    if (category === InventoryCategory.PETS && this._controller?.isVisible) {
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
  subCategorySwitch(subCategory) {}
  updateView() {
    this._view?.update();
  }
  selectItemById(itemId) {
    this._view?.selectById(Number.parseInt(itemId, 10));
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
    for (let petId of this._pets.getKeys())
      if (map.getValue(petId) == null) {
        this._pets.remove(petId);
        this._cachedPetRooms.delete(petId);
        this._view?.removePet(petId);
      }
    for (let pet of map.getValues()) {
      if (pet.room == null) {
        pet.room = this.resolveCurrentRoom(pet) ?? this._cachedPetRooms.get(pet.id) ?? null;
      } else {
        this._cachedPetRooms.delete(pet.id);
      }
      this.addOrUpdatePet(pet);
    }
    this._controller?.setInventoryCategoryInit(InventoryCategory.PETS);
    this.setListInitialized();
    this._view?.update();
  }
  addOrUpdatePet(petData) {
    if (this._pets.replace(petData.id, petData)) {
      this._view?.updatePet(petData);
    } else {
      this._pets.add(petData.id, petData);
      this._view?.addPet(petData);
    }
  }
  onPetRemovedFromInventory(event) {
    let value = this._pets.getValue(event);
    if (value != null) {
      let room = this.resolveCurrentRoom(value);
      if (room != null) {
        value.room = room;
        this._view?.update();
      }
    }
    this.requestPetInventory();
  }
  resolveCurrentRoom(petData) {
    let roomSession = this.roomSession;
    if (roomSession == null || roomSession.userDataManager.getPetUserData(petData.id) == null) return null;
    let room = { id: roomSession.roomId, name: "", description: "" };
    if (!roomSession.isRoomOwner && petData.typeId === PetTypeEnum.MONSTERPLANT) {
      this._cachedPetRooms.set(petData.id, room);
    }
    return room;
  }
  goToPetRoom(petId) {
    let room = this._pets.getValue(petId)?.room;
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
  canSendToHoliday(petId) {
    let value = this._pets.getValue(petId);
    return (
      this._holidayCreditValue != null && value != null && value.room == null && !this._pendingHolidayPetIds.has(petId)
    );
  }
  sendPetToHoliday(petId) {
    if (!this.canSendToHoliday(petId)) return;
    if (this._communication?.connection?.send(new SendPetToHolidayComposer(petId))) {
      this._pendingHolidayPetIds.add(petId);
      this._view?.update();
    }
  }
  onSendPetToHolidayResult(petId, success) {
    if (this._pendingHolidayPetIds.delete(petId)) {
      if (success) {
        this.removePet(petId);
        if (this._petInventoryRequestPending) {
          this._petInventoryRefreshQueued = true;
        }
      } else {
        this._view?.showHolidayError();
        this._view?.update();
      }
    }
  }
  removePet(petId) {
    this._pets.remove(petId);
    this._cachedPetRooms.delete(petId);
    this._view?.removePet(petId);
    this._view?.updateState();
  }
  placePetToRoom(petId, fromDrag = false) {
    let petById = this.getPetById(petId);
    if (petById == null || petById.room != null || this._pendingHolidayPetIds.has(petId)) return false;
    let posture = null;
    if (petById.typeId === PetTypeEnum.MONSTERPLANT) {
      posture = petById.level >= 7 ? "std" : `grw${petById.level}`;
    }
    if (this._controller?.roomSession?.isRoomOwner) {
      let objectId = petById.id * -1;
      this._isPlacing =
        this._roomEngine?.initializeRoomObjectInsert(
          RoomObjectPlacementSource.INVENTORY,
          objectId,
          RoomObjectCategoryEnum.OBJECT_CATEGORY_USER,
          RoomObjectTypeEnum.OBJECT_TYPE_PET,
          petById.figureString,
          null,
          -1,
          -1,
          posture,
        ) ?? false;
      this._controller.closeView();
      return this._isPlacing;
    }
    return this._controller?.roomSession?.arePetsAllowed
      ? (fromDrag || this._communication?.connection.send(new PlacePetMessageComposer(petById.id, 0, 0)), true)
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
  isUnseen(petId) {
    return this._controller?.unseenItemTracker.isUnseen(UnseenItemCategoryEnum.PET, petId) ?? false;
  }
  removeUnseenFurniCounter(petId) {
    let removed = false;
    if (this.isUnseen(petId)) {
      removed = this._controller?.unseenItemTracker.removeUnseen(UnseenItemCategoryEnum.PET, petId) ?? false;
      if (removed) {
        this._controller?.unseenItemTracker.resetCategoryIfEmpty(UnseenItemCategoryEnum.PET);
      }
    }
    return removed;
  }
  getPetById(petId) {
    return this._pets.getValues().find((petData) => petData.id === petId) ?? null;
  }
  onObjectPlaced = __name((event) => {
    if (event instanceof FlashEvent && this._isPlacing && event.type === RoomEngineObjectEvent.PLACED) {
      this._controller?.showView();
      this._isPlacing = false;
    }
  }, "onObjectPlaced");
};
