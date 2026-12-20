var KickMemberMessageComposer = class {
  static {
    __name(this, "KickMemberMessageComposer");
  }
  _data = [];
  constructor(groupId, userId, targetBlocked = false) {
    this._data.push(groupId);
    this._data.push(userId);
    this._data.push(targetBlocked);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
