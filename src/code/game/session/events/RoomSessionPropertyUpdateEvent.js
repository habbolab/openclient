var RoomSessionPropertyUpdateEvent = class extends RoomSessionEvent {
  static {
    __name(this, "RoomSessionPropertyUpdateEvent");
  }
  static ALLOW_PETS = "RSDUE_ALLOW_PETS";
  constructor(type, roomSession, openLandingPage = false, bubbles = false) {
    super(type, roomSession, openLandingPage, bubbles);
  }
};
