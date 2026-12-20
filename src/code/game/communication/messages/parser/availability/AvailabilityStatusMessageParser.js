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
  parse(wrapper) {
    this.isOpen = wrapper.readBoolean();
    this.onShutDown = wrapper.readBoolean();
    if (wrapper.bytesAvailable) {
      this.isAuthenticHabbo = wrapper.readBoolean();
    }
    return true;
  }
};
