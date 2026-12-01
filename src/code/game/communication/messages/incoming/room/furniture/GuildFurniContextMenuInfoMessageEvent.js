var GuildFurniContextMenuInfoMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GuildFurniContextMenuInfoMessageEvent");
  }
  constructor(e) {
    super(e, GuildFurniContextMenuInfoMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
