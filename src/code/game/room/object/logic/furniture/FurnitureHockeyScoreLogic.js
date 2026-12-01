var FurnitureHockeyScoreLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureHockeyScoreLogic");
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE]);
  }
  mouseEvent(e, t) {
    if (e == null || t == null || this.object == null) return;
    let r = null;
    switch (e.type) {
      case FlashMouseEvent.DOUBLE_CLICK:
        if (e.spriteTag === "off") {
          r = 3;
        }
        break;
      case FlashMouseEvent.CLICK:
        if (e.spriteTag === "inc") {
          r = 2;
        } else {
          if (e.spriteTag === "dec") {
            r = 1;
          }
        }
        break;
    }
    if (r != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectStateChangeEvent(RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE, this.object, r),
      );
      return;
    }
    super.mouseEvent(e, t);
  }
  useObject() {
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectStateChangeEvent(RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE, this.object, 3),
      );
    }
  }
};
