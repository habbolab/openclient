var MessageHistoryEntry = class {
  static {
    __name(this, "MessageHistoryEntry");
  }
  senderId;
  senderName;
  senderFigure;
  _content;
  secondsSinceSent;
  messageId;
  constructor(wrapper) {
    this.senderId = wrapper.readInteger();
    this.senderName = wrapper.readString();
    this.senderFigure = wrapper.readString();
    this._content = InstantMessageContentData.parse(wrapper);
    this.secondsSinceSent = wrapper.readInteger();
    this.messageId = wrapper.readString();
  }
  get message() {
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
};
