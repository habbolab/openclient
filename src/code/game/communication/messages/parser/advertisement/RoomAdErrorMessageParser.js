var RoomAdErrorMessageParser = class {
  static {
    __name(this, "RoomAdErrorMessageParser");
  }
  errorCode = 0;
  filteredText = "";
  flush() {
    return true;
  }
  parse(wrapper) {
    this.errorCode = wrapper.readInteger();
    this.filteredText = wrapper.readString();
    return true;
  }
};
