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
  parse(e) {
    this.isInMaintenance = e.readBoolean();
    this.minutesUntilMaintenance = e.readInteger();
    if (e.bytesAvailable) {
      this.duration = e.readInteger();
    }
    return true;
  }
};
