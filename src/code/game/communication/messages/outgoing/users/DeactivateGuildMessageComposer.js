var DeactivateGuildMessageComposer = class {
  static {
    __name(this, "DeactivateGuildMessageComposer");
  }
  _guildId;
  constructor(e) {
    this._guildId = e;
  }
  getMessageArray() {
    return [this._guildId];
  }
  dispose() {}
};
