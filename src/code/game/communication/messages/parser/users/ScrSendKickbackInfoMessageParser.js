var ScrSendKickbackInfoMessageParser = class {
  static {
    __name(this, "ScrSendKickbackInfoMessageParser");
  }
  data = null;
  flush() {
    this.data = null;
    return true;
  }
  parse(wrapper) {
    this.data = new ScrKickbackData(wrapper);
    return true;
  }
};
