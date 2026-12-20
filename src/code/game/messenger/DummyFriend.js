var DummyFriend = class {
  constructor(userId, userName, figure) {
    this._userId = userId;
    this._userName = userName;
    this._figure = figure;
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
