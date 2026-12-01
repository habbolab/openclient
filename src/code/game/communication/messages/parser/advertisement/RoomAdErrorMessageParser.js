var RoomAdErrorMessageParser = class {
  static {
    __name(this, "RoomAdErrorMessageParser");
  }
  errorCode = 0;
  filteredText = "";
  flush() {
    return true;
  }
  parse(e) {
    this.errorCode = e.readInteger();
    this.filteredText = e.readString();
    return true;
  }
};
