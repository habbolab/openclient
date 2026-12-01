var RoomWidgetPetStatusUpdateEvent = class RoomWidgetPetStatusUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(t, r, a, s, o, d = false, c = false) {
    super(RoomWidgetPetStatusUpdateEvent.PET_STATUS_UPDATE, d, c);
    this._petId = t;
    this._canBreed = r;
    this._canHarvest = a;
    this._canRevive = s;
    this._hasBreedingPermission = o;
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
