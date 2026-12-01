var RoomSessionPetStatusUpdateEvent = class RoomSessionPetStatusUpdateEvent extends RoomSessionEvent {
  constructor(t, r, a, s, o, d, c = false, f = false) {
    super(RoomSessionPetStatusUpdateEvent.PET_STATUS_UPDATE, t, c, f);
    this._petId = r;
    this._canBreed = a;
    this._canHarvest = s;
    this._canRevive = o;
    this._hasBreedingPermission = d;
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
