var AcceptFriendMessageComposer = class {
  static {
    __name(this, "AcceptFriendMessageComposer");
  }
  _acceptedRequests = [];
  get disposed() {
    return false;
  }
  addAcceptedRequest(e) {
    this._acceptedRequests.push(e);
  }
  dispose() {
    this._acceptedRequests = [];
  }
  getMessageArray() {
    let e = [this._acceptedRequests.length];
    for (let t of this._acceptedRequests) e.push(t);
    return e;
  }
};
