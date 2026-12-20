var RoomSessionPetInfoUpdateEvent = class RoomSessionPetInfoUpdateEvent extends RoomSessionEvent {
  constructor(roomSession, petInfo, openLandingPage = false, bubbles = false) {
    super(RoomSessionPetInfoUpdateEvent.PET_INFO, roomSession, openLandingPage, bubbles);
    this._petInfo = petInfo;
  }
  static {
    __name(this, "RoomSessionPetInfoUpdateEvent");
  }
  static PET_INFO = "RSPIUE_PET_INFO";
  get petInfo() {
    return this._petInfo;
  }
};
