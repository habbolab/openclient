var DeactivateGuildMessageComposer = class {
  static {
    __name(this, "DeactivateGuildMessageComposer");
  }
  _guildId;
  constructor(guildId) {
    this._guildId = guildId;
  }
  getMessageArray() {
    return [this._guildId];
  }
  dispose() {}
};
