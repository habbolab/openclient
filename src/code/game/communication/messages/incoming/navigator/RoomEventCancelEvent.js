var RoomEventCancelEvent = class extends CoreMessageEvent {
  static {
    __name(this, "RoomEventCancelEvent");
  }
  constructor(e) {
    super(e, RoomEventCancelMessageParser);
  }
};
