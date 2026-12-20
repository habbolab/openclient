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
    let e = 0;
    for (let t of this._forums)
      if (t.unreadMessages > 0) {
        e++;
      }
    return e;
  }
  getForumData(e) {
    for (let t of this._forums) if (t.groupId === e) return t;
    return null;
  }
  updateUnreadMessages(forumData, t) {
    let forumData2 = this.getForumData(forumData.groupId);
    if (forumData2 != null) {
      forumData2.updateFrom(forumData);
      forumData2.lastReadMessageId = t;
    }
  }
};
