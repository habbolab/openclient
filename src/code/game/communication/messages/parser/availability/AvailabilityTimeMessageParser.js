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
  parse(wrapper) {
    this.isOpen = wrapper.readInteger() > 0;
    this.minutesUntilChange = wrapper.readInteger();
    return true;
  }
};
