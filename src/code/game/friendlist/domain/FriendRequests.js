var FriendRequests = class {
  static {
    __name(this, "FriendRequests");
  }
  _deps;
  _requests = [];
  _limit;
  _clubLimit;
  constructor(e, t, r) {
    this._deps = e;
    this._limit = t;
    this._clubLimit = r;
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
    let t = this.getRequestByRequesterId(e);
    if (t != null) {
      t.state = FriendListFriendRequest.STATE_FAILED;
      this._deps.view?.refreshRequestEntry(t);
    }
  }
  addRequest(e) {
    this._requests.push(e);
  }
  addRequestAndUpdateView(e) {
    this._requests.push(e);
    this._deps.view?.addRequest(e);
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
  set limit(e) {
    this._limit = e;
  }
};
