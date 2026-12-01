var FriendRequestQuestCompleteMessageComposer = class {
  static {
    __name(this, "FriendRequestQuestCompleteMessageComposer");
  }
  _data = [];
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
