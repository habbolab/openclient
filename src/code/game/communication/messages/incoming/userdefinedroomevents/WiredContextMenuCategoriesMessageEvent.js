var WiredContextMenuCategoriesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredContextMenuCategoriesMessageEvent");
  }
  constructor(e) {
    super(e, WiredContextMenuCategoriesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
