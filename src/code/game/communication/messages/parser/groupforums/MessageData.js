var MessageData = class MessageData {
  static {
    __name(this, "MessageData");
  }
  _groupId = 0;
  _messageId = 0;
  _messageIndex = 0;
  _authorId = 0;
  _threadId = 0;
  _creationTime = 0;
  _messageText = "";
  _authorName = "";
  _authorFigure = "";
  _state = 0;
  _adminId = 0;
  _adminName = "";
  _adminOperationTimeAsSeccondsAgo = 0;
  _authorPostCount = 0;
  static readFromMessage(wrapper) {
    let messageData = new MessageData();
    messageData.messageId = wrapper.readInteger();
    messageData.messageIndex = wrapper.readInteger();
    messageData.authorId = wrapper.readInteger();
    messageData.authorName = wrapper.readString();
    messageData.authorFigure = wrapper.readString();
    messageData.creationTimeAsSecondsAgo = wrapper.readInteger();
    messageData.messageText = wrapper.readString();
    messageData.state = wrapper.readByte();
    messageData.adminId = wrapper.readInteger();
    messageData.adminName = wrapper.readString();
    messageData.adminOperationTimeAsSeccondsAgo = wrapper.readInteger();
    messageData.authorPostCount = wrapper.readInteger();
    return messageData;
  }
  get state() {
    return this._state;
  }
  set state(state) {
    this._state = state;
  }
  get adminId() {
    return this._adminId;
  }
  set adminId(adminId) {
    this._adminId = adminId;
  }
  get adminName() {
    return this._adminName;
  }
  set adminName(adminName) {
    this._adminName = adminName;
  }
  get adminOperationTimeAsSeccondsAgo() {
    return this._adminOperationTimeAsSeccondsAgo;
  }
  set adminOperationTimeAsSeccondsAgo(adminOperationTimeAsSeccondsAgo) {
    this._adminOperationTimeAsSeccondsAgo = adminOperationTimeAsSeccondsAgo;
  }
  get MessageId() {
    return this._messageId;
  }
  set MessageId(messageId) {
    this._messageId = messageId;
  }
  get creationTime() {
    return this._creationTime;
  }
  set creationTime(creationTime) {
    this._creationTime = creationTime;
  }
  get authorName() {
    return this._authorName;
  }
  set authorName(authorName) {
    this._authorName = authorName;
  }
  get authorFigure() {
    return this._authorFigure;
  }
  set authorFigure(authorFigure) {
    this._authorFigure = authorFigure;
  }
  get threadId() {
    return this._threadId;
  }
  set threadId(threadId) {
    this._threadId = threadId;
  }
  get messageId() {
    return this._messageId;
  }
  set messageId(messageId) {
    this._messageId = messageId;
  }
  get messageIndex() {
    return this._messageIndex;
  }
  set messageIndex(messageIndex) {
    this._messageIndex = messageIndex;
  }
  set groupID(groupId) {
    this._groupId = groupId;
  }
  get groupId() {
    return this._groupId;
  }
  get authorId() {
    return this._authorId;
  }
  set authorId(authorId) {
    this._authorId = authorId;
  }
  get creationTimeAsSecondsAgo() {
    return this._creationTime;
  }
  set creationTimeAsSecondsAgo(creationTime) {
    this._creationTime = creationTime;
  }
  get messageText() {
    return this._messageText;
  }
  set messageText(messageText) {
    this._messageText = messageText;
  }
  get authorPostCount() {
    return this._authorPostCount;
  }
  set authorPostCount(authorPostCount) {
    this._authorPostCount = authorPostCount;
  }
};
