var FurnitureStickieLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureStickieLogic");
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [
      RoomObjectWidgetRequestEvent.STICKIE,
      RoomObjectFurnitureActionEvent.STICKIE,
    ]);
  }
  initialize(xml) {
    super.initialize(xml);
    this.setColorIndexFromItemData();
    this.object?.getModelController()?.setString(RoomObjectVariableEnum.FURNITURE_IS_STICKIE, "");
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    if (roomObjectUpdateMessage instanceof RoomObjectItemDataUpdateMessage && this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.STICKIE, this.object),
      );
    }
    this.setColorIndexFromItemData();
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
        new RoomObjectFurnitureActionEvent(RoomObjectFurnitureActionEvent.STICKIE, this.object),
      );
    }
  }
  setColorIndexFromItemData() {
    if (this.object == null) return;
    let string = this.object.getModel()?.getString(RoomObjectVariableEnum.FURNITURE_DATA) ?? "";
    let colorIndex = ["9CCEFF", "FF9CFF", "9CFF9C", "FFFF33", "FFFFFF", "FF9C9C", "FFCC66", "9CFFFF"].indexOf(string);
    if (colorIndex < 0) {
      colorIndex = 3;
    }
    this.object.getModelController().setNumber(RoomObjectVariableEnum.FURNITURE_COLOR, colorIndex + 1);
  }
};
