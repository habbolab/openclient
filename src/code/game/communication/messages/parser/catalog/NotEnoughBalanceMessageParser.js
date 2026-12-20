var NotEnoughBalanceMessageParser = class {
  static {
    __name(this, "NotEnoughBalanceMessageParser");
  }
  notEnoughCredits = false;
  notEnoughActivityPoints = false;
  activityPointType = 0;
  flush() {
    this.notEnoughCredits = false;
    this.notEnoughActivityPoints = false;
    this.activityPointType = 0;
    return true;
  }
  parse(wrapper) {
    this.notEnoughCredits = wrapper.readBoolean();
    this.notEnoughActivityPoints = wrapper.readBoolean();
    if (wrapper.bytesAvailable) {
      this.activityPointType = wrapper.readInteger();
    }
    return true;
  }
};
