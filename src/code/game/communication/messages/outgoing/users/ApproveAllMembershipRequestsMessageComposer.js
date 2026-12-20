var ApproveAllMembershipRequestsMessageComposer = class {
  static {
    __name(this, "ApproveAllMembershipRequestsMessageComposer");
  }
  _data = [];
  constructor(groupId) {
    this._data.push(groupId);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
