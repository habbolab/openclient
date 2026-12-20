var GetHabboGroupDetailsMessageComposer = class {
  static {
    __name(this, "GetHabboGroupDetailsMessageComposer");
  }
  _data = [];
  constructor(groupId, openWindow) {
    this._data.push(groupId);
    this._data.push(openWindow);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
