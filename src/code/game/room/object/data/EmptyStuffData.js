var EmptyStuffData = class extends StuffDataBase {
  static {
    __name(this, "EmptyStuffData");
  }
  initializeFromIncomingMessage(e) {
    super.initializeFromIncomingMessage(e);
  }
  initializeFromRoomObjectModel(e) {
    super.initializeFromRoomObjectModel(e);
  }
  writeRoomObjectModel(e) {
    super.writeRoomObjectModel(e);
  }
  getLegacyString() {
    return "";
  }
  compare(e) {
    return super.compare(e);
  }
};
