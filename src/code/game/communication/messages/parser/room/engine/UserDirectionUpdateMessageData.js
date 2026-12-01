var UserDirectionUpdateMessageData = class {
  static {
    __name(this, "UserDirectionUpdateMessageData");
  }
  _userIndex;
  _bodyDirection;
  _headDirection;
  constructor(e, t, r) {
    this._userIndex = e;
    this._bodyDirection = t;
    this._headDirection = r;
  }
  get userIndex() {
    return this._userIndex;
  }
  get bodyDirection() {
    return this._bodyDirection;
  }
  get headDirection() {
    return this._headDirection;
  }
};
