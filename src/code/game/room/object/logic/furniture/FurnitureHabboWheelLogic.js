var FurnitureHabboWheelLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureHabboWheelLogic");
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectFurnitureActionEvent.USE_HABBOWHEEL]);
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
  useObject() {
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectFurnitureActionEvent(RoomObjectFurnitureActionEvent.USE_HABBOWHEEL, this.object),
      );
    }
  }
};
