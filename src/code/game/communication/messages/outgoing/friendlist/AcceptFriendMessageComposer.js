var AcceptFriendMessageComposer = class {
  static {
    __name(this, "AcceptFriendMessageComposer");
  }
  _acceptedRequests = [];
  get disposed() {
    return false;
  }
  addAcceptedRequest(acceptedRequest) {
    this._acceptedRequests.push(acceptedRequest);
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
