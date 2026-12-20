var FriendRequests = class {
  static {
    __name(this, "FriendRequests");
  }
  _deps;
  _requests = [];
  _limit;
  _clubLimit;
  constructor(deps, limit, clubLimit) {
    this._deps = deps;
    this._limit = limit;
    this._clubLimit = clubLimit;
  }
  clearAndUpdateView(keepOpen) {
    let toRemove = [];
    for (let request of this._requests)
      if (!keepOpen || request.state !== FriendListFriendRequest.STATE_OPEN) {
        toRemove.push(request);
      }
    for (let request of toRemove) {
      Util.remove(this._requests, request);
      this._deps.view?.removeRequest(request);
      request.dispose();
    }
    this.refreshShading();
  }
  acceptFailed(requesterUserId) {
    let requestByRequesterId = this.getRequestByRequesterId(requesterUserId);
    if (requestByRequesterId != null) {
      requestByRequesterId.state = FriendListFriendRequest.STATE_FAILED;
      this._deps.view?.refreshRequestEntry(requestByRequesterId);
    }
  }
  addRequest(friendRequest) {
    this._requests.push(friendRequest);
  }
  addRequestAndUpdateView(friendRequest) {
    this._requests.push(friendRequest);
    this._deps.view?.addRequest(friendRequest);
  }
  getRequest(requestId) {
    for (let request of this._requests) if (request.requestId === requestId) return request;
    return null;
  }
  getRequestByRequesterId(requesterUserId) {
    for (let request of this._requests) if (request.requesterUserId === requesterUserId) return request;
    return null;
  }
  refreshShading() {
    let shaded = true;
    for (let request of this._requests) {
      shaded = !shaded;
      this._deps.view?.refreshShading(request, shaded);
    }
  }
  getCountOfOpenRequests() {
    let count = 0;
    for (let request of this.requests)
      if (request.state === FriendListFriendRequest.STATE_OPEN) {
        count++;
      }
    return count;
  }
  get requests() {
    return this._requests;
  }
  get limit() {
    return this._limit;
  }
  get clubLimit() {
    return this._clubLimit;
  }
  set limit(limit) {
    this._limit = limit;
  }
};
