var ForumData = class ForumData {
  static {
    __name(this, "ForumData");
  }
  _groupId = 0;
  _name = "";
  _description = "";
  _icon = "";
  _totalThreads = 0;
  _leaderboardScore = 0;
  _totalMessages = 0;
  _unreadMessages = 0;
  _lastMessageId = 0;
  _lastMessageAuthorId = 0;
  _lastMessageAuthorName = "";
  _lastMessageTimeAsSecondsAgo = 0;
  static readFromMessage(e) {
    return ForumData.fillFromMessage(new ForumData(), e);
  }
  static fillFromMessage(e, t) {
    e._groupId = t.readInteger();
    e._name = t.readString();
    e._description = t.readString();
    e._icon = t.readString();
    e._totalThreads = t.readInteger();
    e._leaderboardScore = t.readInteger();
    e._totalMessages = t.readInteger();
    e._unreadMessages = t.readInteger();
    e._lastMessageId = t.readInteger();
    e._lastMessageAuthorId = t.readInteger();
    e._lastMessageAuthorName = t.readString();
    e._lastMessageTimeAsSecondsAgo = t.readInteger();
    return e;
  }
  get groupId() {
    return this._groupId;
  }
  get name() {
    return this._name;
  }
  get description() {
    return this._description;
  }
  get icon() {
    return this._icon;
  }
  get totalThreads() {
    return this._totalThreads;
  }
  get leaderboardScore() {
    return this._leaderboardScore;
  }
  get totalMessages() {
    return this._totalMessages;
  }
  get unreadMessages() {
    return this._unreadMessages;
  }
  get lastMessageId() {
    return this._lastMessageId;
  }
  get lastMessageAuthorId() {
    return this._lastMessageAuthorId;
  }
  get lastMessageAuthorName() {
    return this._lastMessageAuthorName;
  }
  get lastMessageTimeAsSecondsAgo() {
    return this._lastMessageTimeAsSecondsAgo;
  }
  updateFrom(e) {
    this._totalThreads = e._totalThreads;
    this._totalMessages = e._totalMessages;
    this._unreadMessages = e._unreadMessages;
    this._lastMessageAuthorId = e._lastMessageAuthorId;
    this._lastMessageAuthorName = e._lastMessageAuthorName;
    this._lastMessageId = e._lastMessageId;
    this._lastMessageTimeAsSecondsAgo = e._lastMessageTimeAsSecondsAgo;
  }
  get lastReadMessageId() {
    return this._totalMessages - this._unreadMessages;
  }
  set lastReadMessageId(e) {
    this._unreadMessages = this._totalMessages - e;
    if (this._unreadMessages < 0) {
      this._unreadMessages = 0;
    }
  }
  addNewThread(e) {
    this._lastMessageAuthorId = e.lastMessageAuthorId;
    this._lastMessageAuthorName = e.lastMessageAuthorName;
    this._lastMessageId = e.lastMessageId;
    this._lastMessageTimeAsSecondsAgo = e.lastMessageTimeAsSecondsAgo;
    this._totalThreads++;
    this._totalMessages++;
    this._unreadMessages = 0;
  }
};
