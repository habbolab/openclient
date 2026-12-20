var WiredContextMenuCategoriesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredContextMenuCategoriesMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredContextMenuCategoriesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
