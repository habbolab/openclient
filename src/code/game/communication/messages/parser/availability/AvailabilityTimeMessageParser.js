var AvailabilityTimeMessageParser = class {
  static {
    __name(this, "AvailabilityTimeMessageParser");
  }
  isOpen = false;
  minutesUntilChange = 0;
  flush() {
    this.isOpen = false;
    this.minutesUntilChange = 0;
    return true;
  }
  parse(e) {
    this.isOpen = e.readInteger() > 0;
    this.minutesUntilChange = e.readInteger();
    return true;
  }
};
