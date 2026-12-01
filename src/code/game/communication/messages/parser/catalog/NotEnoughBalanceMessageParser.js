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
  parse(e) {
    this.notEnoughCredits = e.readBoolean();
    this.notEnoughActivityPoints = e.readBoolean();
    if (e.bytesAvailable) {
      this.activityPointType = e.readInteger();
    }
    return true;
  }
};
