var RoomToObjectEvent = class extends FlashEvent {
  static {
    __name(this, "RoomToObjectEvent");
  }
  constructor(type, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
  }
};
