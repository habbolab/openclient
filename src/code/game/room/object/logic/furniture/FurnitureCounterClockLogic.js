var FurnitureCounterClockLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureCounterClockLogic");
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE]);
  }
  mouseEvent(e, t) {
    if (!(e == null || t == null || this.object == null)) {
      if (e.type === FlashMouseEvent.DOUBLE_CLICK) {
        let r = null;
        switch (e.spriteTag) {
          case "start_stop":
            r = 1;
            break;
          case "reset":
            r = 2;
            break;
        }
        if (r != null) {
          this.eventDispatcher?.dispatchEvent?.(
            new RoomObjectStateChangeEvent(RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE, this.object, r),
          );
          return;
        }
      }
      super.mouseEvent(e, t);
    }
  }
  useObject() {
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectStateChangeEvent(RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE, this.object, 1),
      );
    }
  }
};
