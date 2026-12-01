var GetGuildFurniContextMenuInfoMessageComposer = class {
  static {
    __name(this, "GetGuildFurniContextMenuInfoMessageComposer");
  }
  constructor(e, t) {
    this._objectId = e;
    this._guildId = t;
  }
  getMessageArray() {
    return [this._objectId, this._guildId];
  }
  dispose() {}
};
