var TitledNotificationMessageParser = class {
  static {
    __name(this, "TitledNotificationMessageParser");
  }
  title = "";
  message = "";
  parameters = [];
  flush() {
    return true;
  }
  parse(e) {
    this.title = e.readString();
    this.message = e.readString();
    this.parameters = [];
    let t = e.readInteger();
    for (let r = 0; r < t; r++) {
      this.parameters.push(e.readString());
      this.parameters.push(e.readString());
    }
    return true;
  }
};
