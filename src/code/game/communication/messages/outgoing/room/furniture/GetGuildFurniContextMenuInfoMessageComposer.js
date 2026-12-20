var GetGuildFurniContextMenuInfoMessageComposer = class {
  static {
    __name(this, "GetGuildFurniContextMenuInfoMessageComposer");
  }
  constructor(objectId, guildId) {
    this._objectId = objectId;
    this._guildId = guildId;
  }
  getMessageArray() {
    return [this._objectId, this._guildId];
  }
  dispose() {}
};
