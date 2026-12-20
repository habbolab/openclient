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
  static readFromMessage(wrapper) {
    let threadData = new ThreadData();
    threadData.threadId = wrapper.readInteger();
    threadData.threadAuthorId = wrapper.readInteger();
    threadData.threadAuthorName = wrapper.readString();
    threadData.header = wrapper.readString();
    threadData.isSticky = wrapper.readBoolean();
    threadData.isLocked = wrapper.readBoolean();
    threadData.creationTimeAsSecondsAgo = wrapper.readInteger();
    threadData.nMessages = wrapper.readInteger();
    threadData.nUnreadMessages = wrapper.readInteger();
    threadData.lastMessageId = wrapper.readInteger();
    threadData.lastMessageAuthorId = wrapper.readInteger();
    threadData.lastMessageAuthorName = wrapper.readString();
    threadData.lastMessageTimeAsSecondsAgo = wrapper.readInteger();
    threadData.state = wrapper.readByte();
    threadData.adminId = wrapper.readInteger();
    threadData.adminName = wrapper.readString();
    threadData.adminOperationTimeAsSecondsAgo = wrapper.readInteger();
    return threadData;
  }
  get adminOperationTimeAsSecondsAgo() {
    return this._adminOperationTimeAsSecondsAgo;
  }
  set adminOperationTimeAsSecondsAgo(adminOperationTimeAsSecondsAgo) {
    this._adminOperationTimeAsSecondsAgo = adminOperationTimeAsSecondsAgo;
  }
  get lastMessageTimeAsSecondsAgo() {
    return this._lastMessageTimeAsSecondsAgo;
  }
  set lastMessageTimeAsSecondsAgo(lastMessageTimeAsSecondsAgo) {
    this._lastMessageTimeAsSecondsAgo = lastMessageTimeAsSecondsAgo;
  }
  get threadId() {
    return this._threadId;
  }
  set threadId(threadId) {
    this._threadId = threadId;
  }
  get threadAuthorId() {
    return this._threadAuthorId;
  }
  set threadAuthorId(threadAuthorId) {
    this._threadAuthorId = threadAuthorId;
  }
  get threadAuthorName() {
    return this._threadAuthorName;
  }
  set threadAuthorName(threadAuthorName) {
    this._threadAuthorName = threadAuthorName;
  }
  get creationTimeAsSecondsAgo() {
    return this._creationTimeAsSecondsAgo;
  }
  set creationTimeAsSecondsAgo(creationTimeAsSecondsAgo) {
    this._creationTimeAsSecondsAgo = creationTimeAsSecondsAgo;
  }
  get header() {
    return this._header;
  }
  set header(header) {
    this._header = header;
  }
  get lastMessageId() {
    return this._lastMessageId;
  }
  set lastMessageId(lastMessageId) {
    this._lastMessageId = lastMessageId;
  }
  get lastMessageAuthorId() {
    return this._lastMessageAuthorId;
  }
  set lastMessageAuthorId(lastMessageAuthorId) {
    this._lastMessageAuthorId = lastMessageAuthorId;
  }
  get lastMessageAuthorName() {
    return this._lastMessageAuthorName;
  }
  set lastMessageAuthorName(lastMessageAuthorName) {
    this._lastMessageAuthorName = lastMessageAuthorName;
  }
  get nMessages() {
    return this._nMessages;
  }
  set nMessages(nMessages) {
    this._nMessages = nMessages;
  }
  get nUnreadMessages() {
    return this._nUnreadMessages;
  }
  set nUnreadMessages(nUnreadMessages) {
    this._nUnreadMessages = nUnreadMessages;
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
  get isSticky() {
    return this._isSticky;
  }
  set isSticky(isSticky) {
    this._isSticky = isSticky;
  }
  get isLocked() {
    return this._isLocked;
  }
  set isLocked(isLocked) {
    this._isLocked = isLocked;
  }
};
