var FurnitureHockeyScoreLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureHockeyScoreLogic");
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE]);
  }
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {
    if (roomSpriteMouseEvent == null || roomGeometry == null || this.object == null) return;
    let r = null;
    switch (roomSpriteMouseEvent.type) {
      case FlashMouseEvent.DOUBLE_CLICK:
        if (roomSpriteMouseEvent.spriteTag === "off") {
          r = 3;
        }
        break;
      case FlashMouseEvent.CLICK:
        if (roomSpriteMouseEvent.spriteTag === "inc") {
          r = 2;
        } else {
          if (roomSpriteMouseEvent.spriteTag === "dec") {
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
    super.mouseEvent(roomSpriteMouseEvent, roomGeometry);
  }
  useObject() {
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectStateChangeEvent(RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE, this.object, 3),
      );
    }
  }
};
