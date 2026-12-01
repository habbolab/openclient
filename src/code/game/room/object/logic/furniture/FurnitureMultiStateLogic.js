var FurnitureMultiStateLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureMultiStateLogic");
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [
      RoomObjectFurnitureActionEvent.CURSOR_REQUEST_BUTTON,
      RoomObjectFurnitureActionEvent.CURSOR_REQUEST_ARROW,
    ]);
  }
  mouseEvent(e, t) {
    if (!(e == null || t == null || this.object == null || this.eventDispatcher == null)) {
      switch (e.type) {
        case FlashMouseEvent.ROLL_OVER:
          this.eventDispatcher?.dispatchEvent?.(
            new RoomObjectFurnitureActionEvent(RoomObjectFurnitureActionEvent.CURSOR_REQUEST_BUTTON, this.object),
          );
          break;
        case FlashMouseEvent.ROLL_OUT:
          this.eventDispatcher?.dispatchEvent?.(
            new RoomObjectFurnitureActionEvent(RoomObjectFurnitureActionEvent.CURSOR_REQUEST_ARROW, this.object),
          );
          break;
      }
      super.mouseEvent(e, t);
    }
  }
};
