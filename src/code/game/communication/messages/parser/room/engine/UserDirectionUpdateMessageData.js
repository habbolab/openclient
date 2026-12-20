var UserDirectionUpdateMessageData = class {
  static {
    __name(this, "UserDirectionUpdateMessageData");
  }
  _userIndex;
  _bodyDirection;
  _headDirection;
  constructor(userIndex, bodyDirection, headDirection) {
    this._userIndex = userIndex;
    this._bodyDirection = bodyDirection;
    this._headDirection = headDirection;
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
