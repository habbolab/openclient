var RoomObjectFloorHoleEvent = class extends RoomObjectEvent {
  static {
    __name(this, "RoomObjectFloorHoleEvent");
  }
  static ADD_HOLE = "ROFHO_ADD_HOLE";
  static REMOVE_HOLE = "ROFHO_REMOVE_HOLE";
  constructor(e, t, r = false, a = false) {
    super(e, t, r, a);
  }
};
