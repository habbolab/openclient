var LockEvent = class extends FlashEvent {
  constructor(t, unknown) {
    super(t);
    this.unknown = unknown;
  }
  static {
    __name(this, "LockEvent");
  }
};
