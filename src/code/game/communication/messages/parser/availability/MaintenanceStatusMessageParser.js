var MaintenanceStatusMessageParser = class {
  static {
    __name(this, "MaintenanceStatusMessageParser");
  }
  isInMaintenance = false;
  minutesUntilMaintenance = 0;
  duration = 15;
  flush() {
    return true;
  }
  parse(wrapper) {
    this.isInMaintenance = wrapper.readBoolean();
    this.minutesUntilMaintenance = wrapper.readInteger();
    if (wrapper.bytesAvailable) {
      this.duration = wrapper.readInteger();
    }
    return true;
  }
};
