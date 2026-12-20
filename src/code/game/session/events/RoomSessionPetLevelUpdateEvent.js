var RoomSessionPetLevelUpdateEvent = class RoomSessionPetLevelUpdateEvent extends RoomSessionEvent {
  constructor(roomSession, petId, level, s = false, o = false) {
    super(RoomSessionPetLevelUpdateEvent.PET_LEVEL_UPDATE, roomSession, s, o);
    this._petId = petId;
    this._level = level;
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
