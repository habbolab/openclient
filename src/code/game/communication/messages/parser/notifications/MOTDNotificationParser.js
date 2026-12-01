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
  parse(e) {
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._messages.push(e.readString());
    return true;
  }
};
