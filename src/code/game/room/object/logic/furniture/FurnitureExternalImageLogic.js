var FurnitureExternalImageLogic = class extends FurnitureWindowLogic {
  static {
    __name(this, "FurnitureExternalImageLogic");
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [
      RoomObjectWidgetRequestEvent.STICKIE,
      RoomObjectFurnitureActionEvent.STICKIE,
    ]);
  }
  get widget() {
    return RoomWidgetEnum.EXTERNAL_IMAGE;
  }
  initialize(xml) {
    super.initialize(xml);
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
};
