var AvatarSearchResults = class {
  static {
    __name(this, "AvatarSearchResults");
  }
  _deps;
  _friends = [];
  _others_ = [];
  _friendRequestsSent = new globalThis.Map();
  constructor(deps) {
    this._deps = deps;
  }
  getResult(e) {
    for (let t of this._friends) if (t.avatarId === e) return t;
    for (let t of this._others_) if (t.avatarId === e) return t;
    return null;
  }
  searchReceived(friends, others_) {
    this._friends = friends;
    this._others_ = others_;
    this._deps.view?.refreshList();
  }
  setFriendRequestSent(e) {
    this._friendRequestsSent.set(e, "yes");
  }
  isFriendRequestSent(e) {
    return this._friendRequestsSent.has(e);
  }
  get friends() {
    return this._friends;
  }
  get others() {
    return this._others_;
  }
};
