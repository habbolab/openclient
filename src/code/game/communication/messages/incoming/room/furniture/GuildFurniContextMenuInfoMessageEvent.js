var GuildFurniContextMenuInfoMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuildFurniContextMenuInfoMessageEvent");
  }
  constructor(callback) {
    super(callback, GuildFurniContextMenuInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
