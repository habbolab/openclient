var LoginFailedHotelClosedMessageParser = class {
  static {
    __name(this, "LoginFailedHotelClosedMessageParser");
  }
  openHour = 0;
  openMinute = 0;
  flush() {
    this.openHour = 0;
    this.openMinute = 0;
    return true;
  }
  parse(wrapper) {
    this.openHour = wrapper.readInteger();
    this.openMinute = wrapper.readInteger();
    return true;
  }
};
