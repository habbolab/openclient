var AvailabilityStatusMessageParser = class {
  static {
    __name(this, "AvailabilityStatusMessageParser");
  }
  isOpen = false;
  onShutDown = false;
  isAuthenticHabbo = false;
  flush() {
    this.isOpen = false;
    this.onShutDown = false;
    this.isAuthenticHabbo = false;
    return true;
  }
  parse(e) {
    this.isOpen = e.readBoolean();
    this.onShutDown = e.readBoolean();
    if (e.bytesAvailable) {
      this.isAuthenticHabbo = e.readBoolean();
    }
    return true;
  }
};
