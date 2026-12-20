var DeselectFavouriteHabboGroupMessageComposer = class {
  static {
    __name(this, "DeselectFavouriteHabboGroupMessageComposer");
  }
  _data = [];
  constructor(groupId) {
    this._data.push(groupId);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
