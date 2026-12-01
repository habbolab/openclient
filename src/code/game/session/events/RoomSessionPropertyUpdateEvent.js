var RoomSessionPropertyUpdateEvent = class extends RoomSessionEvent {
  static {
    __name(this, "RoomSessionPropertyUpdateEvent");
  }
  static ALLOW_PETS = "RSDUE_ALLOW_PETS";
  constructor(e, t, r = false, a = false) {
    super(e, t, r, a);
  }
};
