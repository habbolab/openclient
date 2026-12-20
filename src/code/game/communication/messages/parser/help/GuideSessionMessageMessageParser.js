var GuideSessionMessageMessageParser = class {
  static {
    __name(this, "GuideSessionMessageMessageParser");
  }
  _chatMessage = "";
  _senderId = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._chatMessage = wrapper.readString();
    this._senderId = wrapper.readInteger();
    return true;
  }
  get chatMessage() {
    return this._chatMessage;
  }
  get senderId() {
    return this._senderId;
  }
};
