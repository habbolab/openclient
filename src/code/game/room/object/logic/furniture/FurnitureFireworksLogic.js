var FurnitureFireworksLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureFireworksLogic");
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE]);
  }
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {
    if (roomSpriteMouseEvent == null || roomGeometry == null || this.object == null) return;
    let r = null;
    if (roomSpriteMouseEvent.type === FlashMouseEvent.DOUBLE_CLICK)
      switch (roomSpriteMouseEvent.spriteTag) {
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
    super.mouseEvent(roomSpriteMouseEvent, roomGeometry);
  }
  useObject() {
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectStateChangeEvent(RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE, this.object, 0),
      );
    }
  }
  initialize(e) {
    super.initialize(e);
    if (e == null || this.object == null) return;
    let t = e.child("particlesystems");
    if (t.length() !== 0) {
      this.object.getModelController().setString(RoomObjectVariableEnum.FURNITURE_FIREWORKS_DATA, String(t));
    }
  }
};
