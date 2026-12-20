var FurnitureChestLogic = class FurnitureChestLogic extends FurnitureLogic {
  static {
    __name(this, "FurnitureChestLogic");
  }
  static IS_WIRED_ENABLED_KEY = "is_wired_enabled";
  _isWiredEnabled = false;
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    let t = roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    let r = t?.data instanceof MapStuffData ? t.data : null;
    if (r != null && this.object != null) {
      let a = r.getValue(FurnitureChestLogic.IS_WIRED_ENABLED_KEY) === "1";
      if (a !== this._isWiredEnabled) {
        this._isWiredEnabled = a;
        this.object.getModelController().setNumber(RoomObjectVariableEnum.FURNITURE_CHEST_IS_WIRED_ENABLED, a ? 1 : 0);
        this.update(getTimer());
      }
    }
  }
};
