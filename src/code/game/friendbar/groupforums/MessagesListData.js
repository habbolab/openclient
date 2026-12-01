var MessagesListData = class {
  static {
    __name(this, "MessagesListData");
  }
  _threadId = 0;
  _startIndex = 0;
  _totalMessages = 0;
  _messages = [];
  _messagesById = new HabboMap();
  constructor(e, t, r, a) {
    this._threadId = e;
    this._startIndex = r;
    this._totalMessages = t;
    this._messages = a;
    for (let s of a) this._messagesById.add(s.messageId, s);
  }
  get threadId() {
    return this._threadId;
  }
  get startIndex() {
    return this._startIndex;
  }
  get totalMessages() {
    return this._totalMessages;
  }
  get messages() {
    return this._messages;
  }
  get messagesById() {
    return this._messagesById;
  }
  get size() {
    return this._messages.length;
  }
};
