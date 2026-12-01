var ForumsListData = class {
  static {
    __name(this, "ForumsListData");
  }
  _listCode = 0;
  _totalAmount = 0;
  _startIndex = 0;
  _forums = [];
  constructor(e) {
    this._listCode = e.listCode;
    this._totalAmount = e.totalAmount;
    this._startIndex = e.startIndex;
    this._forums = e.forums ?? [];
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
  updateUnreadMessages(e, t) {
    let r = this.getForumData(e.groupId);
    if (r != null) {
      r.updateFrom(e);
      r.lastReadMessageId = t;
    }
  }
};
