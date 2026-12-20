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
  parse(wrapper) {
    this._groupId = wrapper.readInteger();
    this._threadId = wrapper.readInteger();
    this._startIndex = wrapper.readInteger();
    this._amount = wrapper.readInteger();
    for (let i = 0; i < this._amount; i++) {
      let messageData = MessageData.readFromMessage(wrapper);
      messageData.groupID = this._groupId;
      messageData.threadId = this._threadId;
      this._messages.push(messageData);
    }
    return true;
  }
};
