var ShowEnforceRoomCategoryDialogEvent = class extends CoreMessageEvent {
  static {
    __name(this, "ShowEnforceRoomCategoryDialogEvent");
  }
  constructor(e) {
    super(e, ShowEnforceRoomCategoryDialogParser);
  }
  getParser() {
    return this._parser;
  }
};
