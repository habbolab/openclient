var FurnitureHockeyScoreLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureHockeyScoreLogic");
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE]);
  }
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {
    if (roomSpriteMouseEvent == null || roomGeometry == null || this.object == null) return;
    let newState = null;
    switch (roomSpriteMouseEvent.type) {
      case FlashMouseEvent.DOUBLE_CLICK:
        if (roomSpriteMouseEvent.spriteTag === "off") {
          newState = 3;
        }
        break;
      case FlashMouseEvent.CLICK:
        if (roomSpriteMouseEvent.spriteTag === "inc") {
          newState = 2;
        } else {
          if (roomSpriteMouseEvent.spriteTag === "dec") {
            newState = 1;
          }
        }
        break;
    }
    if (newState != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectStateChangeEvent(RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE, this.object, newState),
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
