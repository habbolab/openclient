var FurnitureChestLogic = class FurnitureChestLogic extends FurnitureLogic {
  static {
    __name(this, "FurnitureChestLogic");
  }
  static IS_WIRED_ENABLED_KEY = "is_wired_enabled";
  _isWiredEnabled = false;
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    let dataMessage = roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    let mapData = dataMessage?.data instanceof MapStuffData ? dataMessage.data : null;
    if (mapData != null && this.object != null) {
      let isWiredEnabled = mapData.getValue(FurnitureChestLogic.IS_WIRED_ENABLED_KEY) === "1";
      if (isWiredEnabled !== this._isWiredEnabled) {
        this._isWiredEnabled = isWiredEnabled;
        this.object
          .getModelController()
          .setNumber(RoomObjectVariableEnum.FURNITURE_CHEST_IS_WIRED_ENABLED, isWiredEnabled ? 1 : 0);
        this.update(getTimer());
      }
    }
  }
};
