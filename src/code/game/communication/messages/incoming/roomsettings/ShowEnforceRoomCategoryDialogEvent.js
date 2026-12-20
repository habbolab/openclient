var ShowEnforceRoomCategoryDialogEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ShowEnforceRoomCategoryDialogEvent");
  }
  constructor(callback) {
    super(callback, ShowEnforceRoomCategoryDialogParser);
  }
  getParser() {
    return this._parser;
  }
};
