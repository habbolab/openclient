var UpdateGuildIdentityMessageComposer = class {
  static {
    __name(this, "UpdateGuildIdentityMessageComposer");
  }
  _data = [];
  constructor(groupId, name, description) {
    this._data.push(groupId);
    this._data.push(name);
    this._data.push(description);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
