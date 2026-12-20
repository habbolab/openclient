var LockEvent = class extends FlashEvent {
  constructor(type, unknown) {
    super(type);
    this.unknown = unknown;
  }
  static {
    __name(this, "LockEvent");
  }
};
