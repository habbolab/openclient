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
  constructor(e) {
    this.senderId = e.readInteger();
    this.senderName = e.readString();
    this.senderFigure = e.readString();
    this._content = InstantMessageContentData.parse(e);
    this.secondsSinceSent = e.readInteger();
    this.messageId = e.readString();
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
