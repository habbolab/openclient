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
  parse(wrapper) {
    this.title = wrapper.readString();
    this.message = wrapper.readString();
    this.parameters = [];
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) {
      this.parameters.push(wrapper.readString());
      this.parameters.push(wrapper.readString());
    }
    return true;
  }
};
