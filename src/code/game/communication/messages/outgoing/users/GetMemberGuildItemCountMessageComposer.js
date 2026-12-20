var GetMemberGuildItemCountMessageComposer = class {
  static {
    __name(this, "GetMemberGuildItemCountMessageComposer");
  }
  _data = [];
  constructor(guildId, userId) {
    this._data.push(guildId);
    this._data.push(userId);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
