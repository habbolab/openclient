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
    let message = [this._acceptedRequests.length];
    for (let requestId of this._acceptedRequests) message.push(requestId);
    return message;
  }
};
