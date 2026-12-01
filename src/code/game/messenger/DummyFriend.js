var DummyFriend = class {
  constructor(e, t, r) {
    this._userId = e;
    this._userName = t;
    this._figure = r;
  }
  static {
    __name(this, "DummyFriend");
  }
  get id() {
    return this._userId;
  }
  get name() {
    return this._userName;
  }
  get gender() {
    return 0;
  }
  get online() {
    return true;
  }
  get followingAllowed() {
    return true;
  }
  get figure() {
    return this._figure;
  }
  get realName() {
    return "";
  }
  get persistedMessageUser() {
    return true;
  }
  get pocketHabboUser() {
    return false;
  }
  get relationshipStatus() {
    return 0;
  }
};
