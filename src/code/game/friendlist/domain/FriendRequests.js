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
  clearAndUpdateView(e) {
    let t = [];
    for (let r of this._requests)
      if (!e || r.state !== FriendListFriendRequest.STATE_OPEN) {
        t.push(r);
      }
    for (let r of t) {
      Util.remove(this._requests, r);
      this._deps.view?.removeRequest(r);
      r.dispose();
    }
    this.refreshShading();
  }
  acceptFailed(e) {
    let requestByRequesterId = this.getRequestByRequesterId(e);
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
  getRequest(e) {
    for (let t of this._requests) if (t.requestId === e) return t;
    return null;
  }
  getRequestByRequesterId(e) {
    for (let t of this._requests) if (t.requesterUserId === e) return t;
    return null;
  }
  refreshShading() {
    let e = true;
    for (let t of this._requests) {
      e = !e;
      this._deps.view?.refreshShading(t, e);
    }
  }
  getCountOfOpenRequests() {
    let e = 0;
    for (let t of this.requests)
      if (t.state === FriendListFriendRequest.STATE_OPEN) {
        e++;
      }
    return e;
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
