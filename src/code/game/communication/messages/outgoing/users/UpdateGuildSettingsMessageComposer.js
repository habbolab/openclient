var UpdateGuildSettingsMessageComposer = class {
  static {
    __name(this, "UpdateGuildSettingsMessageComposer");
  }
  _data = [];
  constructor(groupId, guildType, rightsLevel) {
    this._data.push(groupId);
    this._data.push(guildType);
    this._data.push(rightsLevel);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
