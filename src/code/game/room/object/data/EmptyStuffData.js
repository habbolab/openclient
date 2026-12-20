var EmptyStuffData = class extends StuffDataBase {
  static {
    __name(this, "EmptyStuffData");
  }
  initializeFromIncomingMessage(wrapper) {
    super.initializeFromIncomingMessage(wrapper);
  }
  initializeFromRoomObjectModel(roomObjectModel) {
    super.initializeFromRoomObjectModel(roomObjectModel);
  }
  writeRoomObjectModel(roomObjectModelController) {
    super.writeRoomObjectModel(roomObjectModelController);
  }
  getLegacyString() {
    return "";
  }
  compare(stuffData) {
    return super.compare(stuffData);
  }
};
