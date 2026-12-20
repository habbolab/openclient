var RoomSessionPetStatusUpdateEvent = class RoomSessionPetStatusUpdateEvent extends RoomSessionEvent {
  constructor(
    roomSession,
    petId,
    canBreed,
    canHarvest,
    canRevive,
    hasBreedingPermission,
    openLandingPage = false,
    bubbles = false,
  ) {
    super(RoomSessionPetStatusUpdateEvent.PET_STATUS_UPDATE, roomSession, openLandingPage, bubbles);
    this._petId = petId;
    this._canBreed = canBreed;
    this._canHarvest = canHarvest;
    this._canRevive = canRevive;
    this._hasBreedingPermission = hasBreedingPermission;
  }
  static {
    __name(this, "RoomSessionPetStatusUpdateEvent");
  }
  static PET_STATUS_UPDATE = "RSPFUE_PET_STATUS_UPDATE";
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
