var FurnitureRegionLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureRegionLogic");
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    if (roomObjectUpdateMessage instanceof RoomObjectFurnitureRegionUpdateMessage) {
      let regionData = null;
      if (roomObjectUpdateMessage.title != null) {
        regionData = new FurnitureRegionData(
          this.object.getId(),
          roomObjectUpdateMessage.title,
          roomObjectUpdateMessage.description,
          roomObjectUpdateMessage.xOffset,
          roomObjectUpdateMessage.yOffset,
          roomObjectUpdateMessage.minWidth,
          roomObjectUpdateMessage.minHeight,
          roomObjectUpdateMessage.color,
          roomObjectUpdateMessage.areas,
        );
      }
      this.object.getModelController().setObject(RoomObjectVariableEnum.FURNITURE_REGION_DATA, regionData);
      return;
    }
    super.processUpdateMessage(roomObjectUpdateMessage);
  }
};
