var RoomObjectDataRequestEvent = class extends RoomObjectEvent {
  static {
    __name(this, "RoomObjectDataRequestEvent");
  }
  static CURRENT_USER_ID = "RODRE_CURRENT_USER_ID";
  static URL_PREFIX = "RODRE_URL_PREFIX";
  constructor(type, roomObject, bubbles = false, cancelable = false) {
    super(type, roomObject, bubbles, cancelable);
  }
};
