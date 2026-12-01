var FurnitureRecolorableLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureRecolorableLogic");
  }
  processUpdateMessage(e) {
    super.processUpdateMessage(e);
    if (!(e instanceof RoomObjectDataUpdateMessage) || e.data == null) return;
    let t = e.data instanceof MapStuffData ? e.data : null;
    let r = 16777215;
    if (t != null) {
      r = (this.readChannel(t, "r") << 16) | (this.readChannel(t, "g") << 8) | this.readChannel(t, "b");
    }
    this.object.getModelController().setNumber(RoomObjectVariableEnum.FURNITURE_RECOLORABLE_COLOR, r >>> 0);
  }
  readChannel(e, t) {
    let r = e.getValue(t);
    return r == null || !/^[0-9]{1,3}$/.test(r) || (Number(r) | 0) > 255 ? 255 : Number(r) | 0;
  }
};
