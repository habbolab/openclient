var ModeratorActionMessageComposer = class {
  static {
    __name(this, "ModeratorActionMessageComposer");
  }
  static ACTION_ALERT = 0;
  static ACTION_KICK = 1;
  static ACTION_MESSAGE = 3;
  static ACTION_MESSAGE_AND_SOFT_KICK = 4;
  _data = [];
  constructor(actionType, message, reason) {
    this._data.push(actionType);
    this._data.push(message);
    this._data.push(reason);
  }
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
