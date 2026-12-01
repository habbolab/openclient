var ThreadMessagesMessageParser = class {
  static {
    __name(this, "ThreadMessagesMessageParser");
  }
  _groupId = -1;
  _threadId = -1;
  _startIndex = -1;
  _amount = -1;
  _messages = [];
  get groupId() {
    return this._groupId;
  }
  get threadId() {
    return this._threadId;
  }
  get startIndex() {
    return this._startIndex;
  }
  get amount() {
    return this._amount;
  }
  get messages() {
    return this._messages;
  }
  flush() {
    this._groupId = -1;
    this._threadId = -1;
    this._startIndex = -1;
    this._amount = -1;
    this._messages = [];
    return true;
  }
  parse(e) {
    this._groupId = e.readInteger();
    this._threadId = e.readInteger();
    this._startIndex = e.readInteger();
    this._amount = e.readInteger();
    for (let t = 0; t < this._amount; t++) {
      let r = MessageData.readFromMessage(e);
      r.groupID = this._groupId;
      r.threadId = this._threadId;
      this._messages.push(r);
    }
    return true;
  }
};
