var RoomEventCancelEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomEventCancelEvent");
  }
  constructor(callback) {
    super(callback, RoomEventCancelMessageParser);
  }
};
