var FurnitureClothingChangeLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureClothingChangeLogic");
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectWidgetRequestEvent.CLOTHING_CHANGE]);
  }
  initialize(xml) {
    super.initialize(xml);
    let string = this.object?.getModel()?.getString(RoomObjectVariableEnum.FURNITURE_DATA) ?? "";
    this.updateClothingData(string);
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    let dataMessage = roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    if (dataMessage?.data != null) {
      this.updateClothingData(dataMessage.data.getLegacyString());
    }
  }
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {
    if (!(roomSpriteMouseEvent == null || roomGeometry == null || this.object == null)) {
      if (roomSpriteMouseEvent.type === FlashMouseEvent.DOUBLE_CLICK) {
        this.useObject();
        return;
      }
      super.mouseEvent(roomSpriteMouseEvent, roomGeometry);
    }
  }
  useObject() {
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.CLOTHING_CHANGE, this.object),
      );
    }
  }
  updateClothingData(clothingData) {
    if (this.object == null || clothingData.length === 0) return;
    let clothingParts = clothingData.split(",");
    let modelController = this.object.getModelController();
    if (clothingParts.length > 0) {
      modelController.setString(RoomObjectVariableEnum.FURNITURE_CLOTHING_BOY, clothingParts[0]);
    }
    if (clothingParts.length > 1) {
      modelController.setString(RoomObjectVariableEnum.FURNITURE_CLOTHING_GIRL, clothingParts[1]);
    }
  }
};
