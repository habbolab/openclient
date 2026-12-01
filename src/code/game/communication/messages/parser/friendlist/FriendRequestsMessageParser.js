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
  parse(e) {
    this._totalReqCount = e.readInteger();
    let t = e.readInteger();
    for (let r = 0; r < t; r++) this._reqs.push(new FriendRequestData(e));
    return true;
  }
};
