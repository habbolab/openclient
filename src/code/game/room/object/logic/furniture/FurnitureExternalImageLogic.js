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
  initialize(e) {
    super.initialize(e);
  }
  mouseEvent(e, t) {
    if (!(e == null || t == null || this.object == null)) {
      if (e.type === FlashMouseEvent.DOUBLE_CLICK) {
        this.useObject();
        return;
      }
      super.mouseEvent(e, t);
    }
  }
};
