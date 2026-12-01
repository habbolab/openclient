var ScrSendKickbackInfoMessageParser = class {
  static {
    __name(this, "ScrSendKickbackInfoMessageParser");
  }
  data = null;
  flush() {
    this.data = null;
    return true;
  }
  parse(e) {
    this.data = new ScrKickbackData(e);
    return true;
  }
};
