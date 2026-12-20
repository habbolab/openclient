var FurnitureLabelLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureLabelLogic");
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    if (roomObjectUpdateMessage instanceof RoomObjectFurnitureLabelUpdateMessage) {
      let labelData =
        roomObjectUpdateMessage.text == null
          ? null
          : new FurnitureLabelData(
              this.object.getId(),
              roomObjectUpdateMessage.text,
              FurnitureLabelData.TYPE_LABEL,
              roomObjectUpdateMessage.bubbleColor,
              roomObjectUpdateMessage.visibility,
              roomObjectUpdateMessage.alwaysOpen,
            );
      this.object.getModelController().setObject(RoomObjectVariableEnum.FURNITURE_LABEL_DATA, labelData);
      return;
    }
    super.processUpdateMessage(roomObjectUpdateMessage);
  }
};
