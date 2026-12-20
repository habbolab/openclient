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
  static readFromMessage(wrapper) {
    return ForumData.fillFromMessage(new ForumData(), wrapper);
  }
  static fillFromMessage(forumData, wrapper) {
    forumData._groupId = wrapper.readInteger();
    forumData._name = wrapper.readString();
    forumData._description = wrapper.readString();
    forumData._icon = wrapper.readString();
    forumData._totalThreads = wrapper.readInteger();
    forumData._leaderboardScore = wrapper.readInteger();
    forumData._totalMessages = wrapper.readInteger();
    forumData._unreadMessages = wrapper.readInteger();
    forumData._lastMessageId = wrapper.readInteger();
    forumData._lastMessageAuthorId = wrapper.readInteger();
    forumData._lastMessageAuthorName = wrapper.readString();
    forumData._lastMessageTimeAsSecondsAgo = wrapper.readInteger();
    return forumData;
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
  updateFrom(forumData) {
    this._totalThreads = forumData._totalThreads;
    this._totalMessages = forumData._totalMessages;
    this._unreadMessages = forumData._unreadMessages;
    this._lastMessageAuthorId = forumData._lastMessageAuthorId;
    this._lastMessageAuthorName = forumData._lastMessageAuthorName;
    this._lastMessageId = forumData._lastMessageId;
    this._lastMessageTimeAsSecondsAgo = forumData._lastMessageTimeAsSecondsAgo;
  }
  get lastReadMessageId() {
    return this._totalMessages - this._unreadMessages;
  }
  set lastReadMessageId(messageId) {
    this._unreadMessages = this._totalMessages - messageId;
    if (this._unreadMessages < 0) {
      this._unreadMessages = 0;
    }
  }
  addNewThread(threadData) {
    this._lastMessageAuthorId = threadData.lastMessageAuthorId;
    this._lastMessageAuthorName = threadData.lastMessageAuthorName;
    this._lastMessageId = threadData.lastMessageId;
    this._lastMessageTimeAsSecondsAgo = threadData.lastMessageTimeAsSecondsAgo;
    this._totalThreads++;
    this._totalMessages++;
    this._unreadMessages = 0;
  }
};
