var FurnitureRegionLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureRegionLogic");
  }
  processUpdateMessage(e) {
    if (e instanceof RoomObjectFurnitureRegionUpdateMessage) {
      let t = null;
      if (e.title != null) {
        t = new FurnitureRegionData(
          this.object.getId(),
          e.title,
          e.description,
          e.xOffset,
          e.yOffset,
          e.minWidth,
          e.minHeight,
          e.color,
          e.areas,
        );
      }
      this.object.getModelController().setObject(RoomObjectVariableEnum.FURNITURE_REGION_DATA, t);
      return;
    }
    super.processUpdateMessage(e);
  }
};
