var ChatEntry = class {
  constructor(e, t, r, a, s = 0, o = null, d = null, c = "", f = 0) {
    this._type = e;
    this._chatId = t;
    this._message = r;
    this._secondsSinceSent = a;
    this._senderId = s;
    this._senderName = o;
    this._senderFigure = d;
    this._messageId = c;
    this._awaitConfirmationId = f;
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
    let e = Math.floor((getTimer() - this._clientReceiveTime) / 1e3);
    return this._secondsSinceSent + e;
  }
  sentTimeStamp() {
    return Date.now() - this.secondsSinceSent * 1e3;
  }
  prefixMessageWith(e) {
    if (this._message.type === IlluminaChatBubbleMessage.TYPE_TEXT) {
      this._message = IlluminaChatBubbleMessage.text(`${e}
${this.messageText}`);
    }
  }
  isAwaitingConfirmation() {
    return this._awaitConfirmationId !== 0;
  }
  isConfirmed(e, t) {
    this._awaitConfirmationId = 0;
    this._message = e;
    this._messageId = t;
  }
};
