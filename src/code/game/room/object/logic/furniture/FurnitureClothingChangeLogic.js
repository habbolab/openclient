var FurnitureClothingChangeLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureClothingChangeLogic");
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectWidgetRequestEvent.CLOTHING_CHANGE]);
  }
  initialize(e) {
    super.initialize(e);
    let string = this.object?.getModel()?.getString(RoomObjectVariableEnum.FURNITURE_DATA) ?? "";
    this.updateClothingData(string);
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    let t = roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    if (t?.data != null) {
      this.updateClothingData(t.data.getLegacyString());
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
  updateClothingData(e) {
    if (this.object == null || e.length === 0) return;
    let t = e.split(",");
    let modelController = this.object.getModelController();
    if (t.length > 0) {
      modelController.setString(RoomObjectVariableEnum.FURNITURE_CLOTHING_BOY, t[0]);
    }
    if (t.length > 1) {
      modelController.setString(RoomObjectVariableEnum.FURNITURE_CLOTHING_GIRL, t[1]);
    }
  }
};
