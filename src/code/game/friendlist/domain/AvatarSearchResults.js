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
  getResult(avatarId) {
    for (let t of this._friends) if (t.avatarId === avatarId) return t;
    for (let t of this._others_) if (t.avatarId === avatarId) return t;
    return null;
  }
  searchReceived(friends, others_) {
    this._friends = friends;
    this._others_ = others_;
    this._deps.view?.refreshList();
  }
  setFriendRequestSent(avatarId) {
    this._friendRequestsSent.set(avatarId, "yes");
  }
  isFriendRequestSent(avatarId) {
    return this._friendRequestsSent.has(avatarId);
  }
  get friends() {
    return this._friends;
  }
  get others() {
    return this._others_;
  }
};
