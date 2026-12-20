var RoomWidgetPetStatusUpdateEvent = class RoomWidgetPetStatusUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(petId, canBreed, canHarvest, canRevive, hasBreedingPermission, bubbles = false, cancelable = false) {
    super(RoomWidgetPetStatusUpdateEvent.PET_STATUS_UPDATE, bubbles, cancelable);
    this._petId = petId;
    this._canBreed = canBreed;
    this._canHarvest = canHarvest;
    this._canRevive = canRevive;
    this._hasBreedingPermission = hasBreedingPermission;
  }
  static {
    __name(this, "RoomWidgetPetStatusUpdateEvent");
  }
  static PET_STATUS_UPDATE = "RWPIUE_PET_STATUS_UPDATE";
  get petId() {
    return this._petId;
  }
  get canBreed() {
    return this._canBreed;
  }
  get canHarvest() {
    return this._canHarvest;
  }
  get canRevive() {
    return this._canRevive;
  }
  get hasBreedingPermission() {
    return this._hasBreedingPermission;
  }
};
