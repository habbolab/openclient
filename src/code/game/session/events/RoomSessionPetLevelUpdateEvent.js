var RoomSessionPetLevelUpdateEvent = class RoomSessionPetLevelUpdateEvent extends RoomSessionEvent {
  constructor(roomSession, petId, level, openLandingPage = false, bubbles = false) {
    super(RoomSessionPetLevelUpdateEvent.PET_LEVEL_UPDATE, roomSession, openLandingPage, bubbles);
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
