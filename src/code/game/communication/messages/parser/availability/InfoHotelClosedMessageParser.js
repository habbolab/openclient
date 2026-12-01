var InfoHotelClosedMessageParser = class {
  static {
    __name(this, "InfoHotelClosedMessageParser");
  }
  openHour = 0;
  openMinute = 0;
  userThrownOutAtClose = false;
  flush() {
    this.openHour = 0;
    this.openMinute = 0;
    this.userThrownOutAtClose = false;
    return true;
  }
  parse(e) {
    this.openHour = e.readInteger();
    this.openMinute = e.readInteger();
    this.userThrownOutAtClose = e.readBoolean();
    return true;
  }
};
