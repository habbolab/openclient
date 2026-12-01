var InfoHotelClosingMessageParser = class {
  static {
    __name(this, "InfoHotelClosingMessageParser");
  }
  minutesUntilClosing = 0;
  flush() {
    this.minutesUntilClosing = 0;
    return true;
  }
  parse(e) {
    this.minutesUntilClosing = e.readInteger();
    return true;
  }
};
