var RemoveAdminRightsFromMemberMessageComposer = class {
  static {
    __name(this, "RemoveAdminRightsFromMemberMessageComposer");
  }
  _data = [];
  constructor(groupId, userId) {
    this._data.push(groupId);
    this._data.push(userId);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
