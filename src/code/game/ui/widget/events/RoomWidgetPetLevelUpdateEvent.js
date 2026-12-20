var RoomWidgetPetLevelUpdateEvent = class RoomWidgetPetLevelUpdateEvent extends RoomWidgetUpdateEvent {
  constructor(petId, level, bubbles = false, cancelable = false) {
    super(RoomWidgetPetLevelUpdateEvent.PET_LEVEL_UPDATE, bubbles, cancelable);
    this._petId = petId;
    this._level = level;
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
