var GetDiscordPreferencesMessageComposer = class {
  static {
    __name(this, "GetDiscordPreferencesMessageComposer");
  }
  _array = [];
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
