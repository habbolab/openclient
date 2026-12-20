var MOTDNotificationParser = class {
  static {
    __name(this, "MOTDNotificationParser");
  }
  _messages = [];
  get messages() {
    return this._messages;
  }
  flush() {
    this._messages = [];
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._messages.push(wrapper.readString());
    return true;
  }
};
