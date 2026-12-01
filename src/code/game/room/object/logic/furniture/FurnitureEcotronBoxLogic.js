var FurnitureEcotronBoxLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureEcotronBoxLogic");
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectWidgetRequestEvent.ECOTRONBOX]);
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
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.ECOTRONBOX, this.object),
      );
    }
  }
};
