var FurnitureRecolorableLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureRecolorableLogic");
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    if (!(roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage) || roomObjectUpdateMessage.data == null)
      return;
    let t = roomObjectUpdateMessage.data instanceof MapStuffData ? roomObjectUpdateMessage.data : null;
    let r = 16777215;
    if (t != null) {
      r = (this.readChannel(t, "r") << 16) | (this.readChannel(t, "g") << 8) | this.readChannel(t, "b");
    }
    this.object.getModelController().setNumber(RoomObjectVariableEnum.FURNITURE_RECOLORABLE_COLOR, r >>> 0);
  }
  readChannel(mapStuffData, t) {
    let value = mapStuffData.getValue(t);
    return value == null || !/^[0-9]{1,3}$/.test(value) || (Number(value) | 0) > 255 ? 255 : Number(value) | 0;
  }
};
