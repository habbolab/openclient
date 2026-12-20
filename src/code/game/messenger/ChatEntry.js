var ChatEntry = class {
  constructor(
    type,
    chatId,
    message,
    secondsSinceSent,
    senderId = 0,
    senderName = null,
    senderFigure = null,
    messageId = "",
    awaitConfirmationId = 0,
  ) {
    this._type = type;
    this._chatId = chatId;
    this._message = message;
    this._secondsSinceSent = secondsSinceSent;
    this._senderId = senderId;
    this._senderName = senderName;
    this._senderFigure = senderFigure;
    this._messageId = messageId;
    this._awaitConfirmationId = awaitConfirmationId;
    this._clientReceiveTime = getTimer();
  }
  static {
    __name(this, "ChatEntry");
  }
  static TYPE_OWN_CHAT = 1;
  static TYPE_OTHER_CHAT = 2;
  static TYPE_NOTIFICATION = 3;
  static TYPE_INFO = 4;
  static TYPE_INVITATION = 5;
  _clientReceiveTime;
  get type() {
    return this._type;
  }
  get chatId() {
    return this._chatId;
  }
  get message() {
    return this._message;
  }
  get messageText() {
    return this._message.type === IlluminaChatBubbleMessage.TYPE_TEXT ? this._message.textValue : "";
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
  get awaitConfirmationId() {
    return this._awaitConfirmationId;
  }
  get messageId() {
    return this._messageId;
  }
  get secondsSinceSent() {
    let elapsedSeconds = Math.floor((getTimer() - this._clientReceiveTime) / 1e3);
    return this._secondsSinceSent + elapsedSeconds;
  }
  sentTimeStamp() {
    return Date.now() - this.secondsSinceSent * 1e3;
  }
  prefixMessageWith(prefix) {
    if (this._message.type === IlluminaChatBubbleMessage.TYPE_TEXT) {
      this._message = IlluminaChatBubbleMessage.text(`${prefix}
${this.messageText}`);
    }
  }
  isAwaitingConfirmation() {
    return this._awaitConfirmationId !== 0;
  }
  isConfirmed(message, messageId) {
    this._awaitConfirmationId = 0;
    this._message = message;
    this._messageId = messageId;
  }
};
