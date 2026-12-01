var FurnitureLabelLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureLabelLogic");
  }
  processUpdateMessage(e) {
    if (e instanceof RoomObjectFurnitureLabelUpdateMessage) {
      let t =
        e.text == null
          ? null
          : new FurnitureLabelData(
              this.object.getId(),
              e.text,
              FurnitureLabelData.TYPE_LABEL,
              e.bubbleColor,
              e.visibility,
              e.alwaysOpen,
            );
      this.object.getModelController().setObject(RoomObjectVariableEnum.FURNITURE_LABEL_DATA, t);
      return;
    }
    super.processUpdateMessage(e);
  }
};
