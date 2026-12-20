var ShowEnforceRoomCategoryDialogParser = class {
  static {
    __name(this, "ShowEnforceRoomCategoryDialogParser");
  }
  _selectionType = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._selectionType = wrapper.readInteger();
    return true;
  }
  get selectionType() {
    return this._selectionType;
  }
};
