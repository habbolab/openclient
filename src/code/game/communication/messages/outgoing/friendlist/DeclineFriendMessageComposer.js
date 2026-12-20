var DeclineFriendMessageComposer = class {
  static {
    __name(this, "DeclineFriendMessageComposer");
  }
  _declinedRequests = [];
  get disposed() {
    return false;
  }
  addDeclinedRequest(declinedRequest) {
    this._declinedRequests.push(declinedRequest);
  }
  dispose() {
    this._declinedRequests = [];
  }
  getMessageArray() {
    if (this._declinedRequests.length === 0) return [true, 0];
    let message = [false, this._declinedRequests.length];
    for (let requestId of this._declinedRequests) message.push(requestId);
    return message;
  }
};
