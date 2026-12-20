var FurnitureRecolorableLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureRecolorableLogic");
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    if (!(roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage) || roomObjectUpdateMessage.data == null)
      return;
    let mapStuffData = roomObjectUpdateMessage.data instanceof MapStuffData ? roomObjectUpdateMessage.data : null;
    let color = 16777215;
    if (mapStuffData != null) {
      color =
        (this.readChannel(mapStuffData, "r") << 16) |
        (this.readChannel(mapStuffData, "g") << 8) |
        this.readChannel(mapStuffData, "b");
    }
    this.object.getModelController().setNumber(RoomObjectVariableEnum.FURNITURE_RECOLORABLE_COLOR, color >>> 0);
  }
  readChannel(mapStuffData, key) {
    let value = mapStuffData.getValue(key);
    return value == null || !/^[0-9]{1,3}$/.test(value) || (Number(value) | 0) > 255 ? 255 : Number(value) | 0;
  }
};
