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
  static readFromMessage(e) {
    let t = new MessageData();
    t.messageId = e.readInteger();
    t.messageIndex = e.readInteger();
    t.authorId = e.readInteger();
    t.authorName = e.readString();
    t.authorFigure = e.readString();
    t.creationTimeAsSecondsAgo = e.readInteger();
    t.messageText = e.readString();
    t.state = e.readByte();
    t.adminId = e.readInteger();
    t.adminName = e.readString();
    t.adminOperationTimeAsSeccondsAgo = e.readInteger();
    t.authorPostCount = e.readInteger();
    return t;
  }
  get state() {
    return this._state;
  }
  set state(e) {
    this._state = e;
  }
  get adminId() {
    return this._adminId;
  }
  set adminId(e) {
    this._adminId = e;
  }
  get adminName() {
    return this._adminName;
  }
  set adminName(e) {
    this._adminName = e;
  }
  get adminOperationTimeAsSeccondsAgo() {
    return this._adminOperationTimeAsSeccondsAgo;
  }
  set adminOperationTimeAsSeccondsAgo(e) {
    this._adminOperationTimeAsSeccondsAgo = e;
  }
  get MessageId() {
    return this._messageId;
  }
  set MessageId(e) {
    this._messageId = e;
  }
  get creationTime() {
    return this._creationTime;
  }
  set creationTime(e) {
    this._creationTime = e;
  }
  get authorName() {
    return this._authorName;
  }
  set authorName(e) {
    this._authorName = e;
  }
  get authorFigure() {
    return this._authorFigure;
  }
  set authorFigure(e) {
    this._authorFigure = e;
  }
  get threadId() {
    return this._threadId;
  }
  set threadId(e) {
    this._threadId = e;
  }
  get messageId() {
    return this._messageId;
  }
  set messageId(e) {
    this._messageId = e;
  }
  get messageIndex() {
    return this._messageIndex;
  }
  set messageIndex(e) {
    this._messageIndex = e;
  }
  set groupID(e) {
    this._groupId = e;
  }
  get groupId() {
    return this._groupId;
  }
  get authorId() {
    return this._authorId;
  }
  set authorId(e) {
    this._authorId = e;
  }
  get creationTimeAsSecondsAgo() {
    return this._creationTime;
  }
  set creationTimeAsSecondsAgo(e) {
    this._creationTime = e;
  }
  get messageText() {
    return this._messageText;
  }
  set messageText(e) {
    this._messageText = e;
  }
  get authorPostCount() {
    return this._authorPostCount;
  }
  set authorPostCount(e) {
    this._authorPostCount = e;
  }
};
