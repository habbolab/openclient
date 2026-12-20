var NewConsoleMessageMessageParser = class {
  static {
    __name(this, "NewConsoleMessageMessageParser");
  }
  _chatId = 0;
  _content = null;
  _secondsSinceSent = 0;
  _messageId = "";
  _confirmationId = 0;
  _senderId = 0;
  _senderName = "";
  _senderFigure = "";
  get chatId() {
    return this._chatId;
  }
  get messageText() {
    return this._content !== null ? this._content.messageText : "";
  }
  get messageType() {
    return this._content !== null ? this._content.messageType : InstantMessageContentData.TYPE_TEXT;
  }
  get habbiconId() {
    return this._content !== null ? this._content.habbiconId : 0;
  }
  get content() {
    return this._content;
  }
  get secondsSinceSent() {
    return this._secondsSinceSent;
  }
  get messageId() {
    return this._messageId;
  }
  get confirmationId() {
    return this._confirmationId;
  }
  get senderId() {
    return this._senderId;
  }
  get senderName() {
    return this._senderName;
  }
  get senderFigure() {
    return this._senderFigure;
  }
  flush() {
    return true;
  }
  parse(wrapper) {
    this._chatId = wrapper.readInteger();
    this._content = InstantMessageContentData.parse(wrapper);
    this._secondsSinceSent = wrapper.readInteger();
    this._messageId = wrapper.readString();
    this._confirmationId = wrapper.readInteger();
    this._senderId = wrapper.readInteger();
    this._senderName = wrapper.readString();
    this._senderFigure = wrapper.readString();
    return true;
  }
};
