var SetDiscordPreferencesMessageComposer = class {
  static {
    __name(this, "SetDiscordPreferencesMessageComposer");
  }
  _array = [];
  constructor(version, showHabbo, shareActivity, hideInHiddenRooms, allowJoining) {
    this._array.push(version);
    this._array.push(showHabbo);
    this._array.push(shareActivity);
    this._array.push(hideInHiddenRooms);
    this._array.push(allowJoining);
  }
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return this._array == null;
  }
};
