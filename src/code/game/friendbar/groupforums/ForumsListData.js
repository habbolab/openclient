var ForumsListData = class {
  static {
    __name(this, "ForumsListData");
  }
  _listCode = 0;
  _totalAmount = 0;
  _startIndex = 0;
  _forums = [];
  constructor(getForumsListMessageParser) {
    this._listCode = getForumsListMessageParser.listCode;
    this._totalAmount = getForumsListMessageParser.totalAmount;
    this._startIndex = getForumsListMessageParser.startIndex;
    this._forums = getForumsListMessageParser.forums ?? [];
  }
  get listCode() {
    return this._listCode;
  }
  get totalAmount() {
    return this._totalAmount;
  }
  get startIndex() {
    return this._startIndex;
  }
  get forums() {
    return this._forums;
  }
  get unreadForumsCount() {
    let count = 0;
    for (let forumData of this._forums)
      if (forumData.unreadMessages > 0) {
        count++;
      }
    return count;
  }
  getForumData(groupId) {
    for (let forumData of this._forums) if (forumData.groupId === groupId) return forumData;
    return null;
  }
  updateUnreadMessages(forumData, lastReadMessageId) {
    let existingForumData = this.getForumData(forumData.groupId);
    if (existingForumData != null) {
      existingForumData.updateFrom(forumData);
      existingForumData.lastReadMessageId = lastReadMessageId;
    }
  }
};
