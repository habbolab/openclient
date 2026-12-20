var MessagesListData = class {
  static {
    __name(this, "MessagesListData");
  }
  _threadId = 0;
  _startIndex = 0;
  _totalMessages = 0;
  _messages = [];
  _messagesById = new HabboMap();
  constructor(threadId, totalMessages, startIndex, messages) {
    this._threadId = threadId;
    this._startIndex = startIndex;
    this._totalMessages = totalMessages;
    this._messages = messages;
    for (let message of messages) this._messagesById.add(message.messageId, message);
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
