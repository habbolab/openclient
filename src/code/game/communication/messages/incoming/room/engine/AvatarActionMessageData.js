var AvatarActionMessageData = class {
  static {
    __name(this, "AvatarActionMessageData");
  }
  _actionType;
  _actionParameter;
  constructor(e, t) {
    this._actionType = e;
    this._actionParameter = t;
  }
  get actionType() {
    return this._actionType;
  }
  get actionParameter() {
    return this._actionParameter;
  }
  toString() {
    return `${this._actionType}:${this._actionParameter}`;
  }
};
