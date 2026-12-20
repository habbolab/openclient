var AvatarActionMessageData = class {
  static {
    __name(this, "AvatarActionMessageData");
  }
  _actionType;
  _actionParameter;
  constructor(actionType, actionParameter) {
    this._actionType = actionType;
    this._actionParameter = actionParameter;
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
