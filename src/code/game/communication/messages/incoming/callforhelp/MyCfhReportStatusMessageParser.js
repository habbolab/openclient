var MyCfhReportStatusMessageParser = class {
  static {
    __name(this, "MyCfhReportStatusMessageParser");
  }
  messages = null;
  flush() {
    this.messages = null;
    return true;
  }
  parse(wrapper) {
    this.messages = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this.messages.push(new CfhReportMessage(wrapper));
    return true;
  }
};
