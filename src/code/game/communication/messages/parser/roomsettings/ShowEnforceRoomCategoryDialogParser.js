var ShowEnforceRoomCategoryDialogParser = class {
  static {
    __name(this, "ShowEnforceRoomCategoryDialogParser");
  }
  _selectionType = 0;
  flush() {
    return true;
  }
  parse(e) {
    this._selectionType = e.readInteger();
    return true;
  }
  get selectionType() {
    return this._selectionType;
  }
};
