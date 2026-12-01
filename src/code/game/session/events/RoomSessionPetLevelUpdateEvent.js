var RoomSessionPetLevelUpdateEvent = class RoomSessionPetLevelUpdateEvent extends RoomSessionEvent {
  constructor(t, r, a, s = false, o = false) {
    super(RoomSessionPetLevelUpdateEvent.PET_LEVEL_UPDATE, t, s, o);
    this._petId = r;
    this._level = a;
  }
  static {
    __name(this, "RoomSessionPetLevelUpdateEvent");
  }
  static PET_LEVEL_UPDATE = "RSPLUE_PET_LEVEL_UPDATE";
  get petId() {
    return this._petId;
  }
  get level() {
    return this._level;
  }
};
