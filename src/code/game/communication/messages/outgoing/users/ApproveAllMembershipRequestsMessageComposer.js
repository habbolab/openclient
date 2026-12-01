var ApproveAllMembershipRequestsMessageComposer = class {
  static {
    __name(this, "ApproveAllMembershipRequestsMessageComposer");
  }
  _data = [];
  constructor(e) {
    this._data.push(e);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
