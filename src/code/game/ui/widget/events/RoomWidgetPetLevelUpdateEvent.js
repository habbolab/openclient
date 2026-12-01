var RoomWidgetPetLevelUpdateEvent = class RoomWidgetPetLevelUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(t, r, a = false, s = false) {
    super(RoomWidgetPetLevelUpdateEvent.PET_LEVEL_UPDATE, a, s);
    this._petId = t;
    this._level = r;
  }
  static {
    __name(this, "RoomWidgetPetLevelUpdateEvent");
  }
  static PET_LEVEL_UPDATE = "RWPLUE_PET_LEVEL_UPDATE";
  get petId() {
    return this._petId;
  }
  get level() {
    return this._level;
  }
};
