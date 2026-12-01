var RoomSessionPetInfoUpdateEvent = class RoomSessionPetInfoUpdateEvent extends RoomSessionEvent {
  constructor(t, r, a = false, s = false) {
    super(RoomSessionPetInfoUpdateEvent.PET_INFO, t, a, s);
    this._petInfo = r;
  }
  static {
    __name(this, "RoomSessionPetInfoUpdateEvent");
  }
  static PET_INFO = "RSPIUE_PET_INFO";
  get petInfo() {
    return this._petInfo;
  }
};
