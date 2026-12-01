var FigureSetIdRemovedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FigureSetIdRemovedEvent");
  }
  constructor(e) {
    super(e, FigureSetIdRemovedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
