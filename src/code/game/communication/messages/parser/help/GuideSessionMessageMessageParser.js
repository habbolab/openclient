var GuideSessionMessageMessageParser = class {
  static {
    __name(this, "GuideSessionMessageMessageParser");
  }
  _chatMessage = "";
  _senderId = 0;
  flush() {
    return true;
  }
  parse(e) {
    this._chatMessage = e.readString();
    this._senderId = e.readInteger();
    return true;
  }
  get chatMessage() {
    return this._chatMessage;
  }
  get senderId() {
    return this._senderId;
  }
};
