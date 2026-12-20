var FriendRequestsMessageParser = class {
  static {
    __name(this, "FriendRequestsMessageParser");
  }
  _totalReqCount = 0;
  _reqs = [];
  get totalReqCount() {
    return this._totalReqCount;
  }
  get reqs() {
    return this._reqs;
  }
  flush() {
    this._reqs = [];
    return true;
  }
  parse(wrapper) {
    this._totalReqCount = wrapper.readInteger();
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++) this._reqs.push(new FriendRequestData(wrapper));
    return true;
  }
};
