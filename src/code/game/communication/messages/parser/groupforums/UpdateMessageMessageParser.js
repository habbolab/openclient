var UpdateMessageMessageParser = class {
  static {
    __name(this, "UpdateMessageMessageParser");
  }
  _groupId = -1;
  _threadId = -1;
  _message = null;
  get groupId() {
    return this._groupId;
  }
  get threadId() {
    return this._threadId;
  }
  get message() {
    return this._message;
  }
  flush() {
    this._groupId = -1;
    this._threadId = -1;
    this._message = null;
    return true;
  }
  parse(e) {
    this._groupId = e.readInteger();
    this._threadId = e.readInteger();
    this._message = MessageData.readFromMessage(e);
    return true;
  }
};
