var FurnitureWelcomeGiftLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureWelcomeGiftLogic");
  }
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {
    if (!(roomSpriteMouseEvent == null || roomGeometry == null || this.object == null)) {
      if (roomSpriteMouseEvent.type === FlashMouseEvent.DOUBLE_CLICK) {
        this.eventDispatcher?.dispatchEvent?.(
          new RoomObjectStateChangeEvent(RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE, this.object),
        );
      }
      super.mouseEvent(roomSpriteMouseEvent, roomGeometry);
    }
  }
};
