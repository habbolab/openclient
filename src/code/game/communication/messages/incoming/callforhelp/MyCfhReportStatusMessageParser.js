var MyCfhReportStatusMessageParser = class {
  static {
    __name(this, "MyCfhReportStatusMessageParser");
  }
  messages = null;
  flush() {
    this.messages = null;
    return true;
  }
  parse(e) {
    this.messages = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this.messages.push(new CfhReportMessage(e));
    return true;
  }
};
