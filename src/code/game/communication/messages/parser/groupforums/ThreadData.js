var ThreadData = class ThreadData {
  static {
    __name(this, "ThreadData");
  }
  _threadId = 0;
  _threadAuthorId = 0;
  _threadAuthorName = "";
  _creationTimeAsSecondsAgo = 0;
  _header = "";
  _nMessages = 0;
  _nUnreadMessages = 0;
  _lastMessageId = 0;
  _lastMessageAuthorId = 0;
  _lastMessageAuthorName = "";
  _lastMessageTimeAsSecondsAgo = 0;
  _state = 0;
  _adminId = 0;
  _adminName = "";
  _adminOperationTimeAsSecondsAgo = 0;
  _isSticky = false;
  _isLocked = false;
  static readFromMessage(e) {
    let t = new ThreadData();
    t.threadId = e.readInteger();
    t.threadAuthorId = e.readInteger();
    t.threadAuthorName = e.readString();
    t.header = e.readString();
    t.isSticky = e.readBoolean();
    t.isLocked = e.readBoolean();
    t.creationTimeAsSecondsAgo = e.readInteger();
    t.nMessages = e.readInteger();
    t.nUnreadMessages = e.readInteger();
    t.lastMessageId = e.readInteger();
    t.lastMessageAuthorId = e.readInteger();
    t.lastMessageAuthorName = e.readString();
    t.lastMessageTimeAsSecondsAgo = e.readInteger();
    t.state = e.readByte();
    t.adminId = e.readInteger();
    t.adminName = e.readString();
    t.adminOperationTimeAsSecondsAgo = e.readInteger();
    return t;
  }
  get adminOperationTimeAsSecondsAgo() {
    return this._adminOperationTimeAsSecondsAgo;
  }
  set adminOperationTimeAsSecondsAgo(e) {
    this._adminOperationTimeAsSecondsAgo = e;
  }
  get lastMessageTimeAsSecondsAgo() {
    return this._lastMessageTimeAsSecondsAgo;
  }
  set lastMessageTimeAsSecondsAgo(e) {
    this._lastMessageTimeAsSecondsAgo = e;
  }
  get threadId() {
    return this._threadId;
  }
  set threadId(e) {
    this._threadId = e;
  }
  get threadAuthorId() {
    return this._threadAuthorId;
  }
  set threadAuthorId(e) {
    this._threadAuthorId = e;
  }
  get threadAuthorName() {
    return this._threadAuthorName;
  }
  set threadAuthorName(e) {
    this._threadAuthorName = e;
  }
  get creationTimeAsSecondsAgo() {
    return this._creationTimeAsSecondsAgo;
  }
  set creationTimeAsSecondsAgo(e) {
    this._creationTimeAsSecondsAgo = e;
  }
  get header() {
    return this._header;
  }
  set header(e) {
    this._header = e;
  }
  get lastMessageId() {
    return this._lastMessageId;
  }
  set lastMessageId(e) {
    this._lastMessageId = e;
  }
  get lastMessageAuthorId() {
    return this._lastMessageAuthorId;
  }
  set lastMessageAuthorId(e) {
    this._lastMessageAuthorId = e;
  }
  get lastMessageAuthorName() {
    return this._lastMessageAuthorName;
  }
  set lastMessageAuthorName(e) {
    this._lastMessageAuthorName = e;
  }
  get nMessages() {
    return this._nMessages;
  }
  set nMessages(e) {
    this._nMessages = e;
  }
  get nUnreadMessages() {
    return this._nUnreadMessages;
  }
  set nUnreadMessages(e) {
    this._nUnreadMessages = e;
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
  get isSticky() {
    return this._isSticky;
  }
  set isSticky(e) {
    this._isSticky = e;
  }
  get isLocked() {
    return this._isLocked;
  }
  set isLocked(e) {
    this._isLocked = e;
  }
};
