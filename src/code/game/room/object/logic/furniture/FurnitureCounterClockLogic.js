var FurnitureCounterClockLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureCounterClockLogic");
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE]);
  }
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {
    if (!(roomSpriteMouseEvent == null || roomGeometry == null || this.object == null)) {
      if (roomSpriteMouseEvent.type === FlashMouseEvent.DOUBLE_CLICK) {
        let state = null;
        switch (roomSpriteMouseEvent.spriteTag) {
          case "start_stop":
            state = 1;
            break;
          case "reset":
            state = 2;
            break;
        }
        if (state != null) {
          this.eventDispatcher?.dispatchEvent?.(
            new RoomObjectStateChangeEvent(RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE, this.object, state),
          );
          return;
        }
      }
      super.mouseEvent(roomSpriteMouseEvent, roomGeometry);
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
