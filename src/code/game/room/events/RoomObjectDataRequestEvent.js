var RoomObjectDataRequestEvent = class extends RoomObjectEvent {
  static {
    __name(this, "RoomObjectDataRequestEvent");
  }
  static CURRENT_USER_ID = "RODRE_CURRENT_USER_ID";
  static URL_PREFIX = "RODRE_URL_PREFIX";
  constructor(e, t, r = false, a = false) {
    super(e, t, r, a);
  }
};
