var FurnitureWelcomeGiftLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureWelcomeGiftLogic");
  }
  mouseEvent(e, t) {
    if (!(e == null || t == null || this.object == null)) {
      if (e.type === FlashMouseEvent.DOUBLE_CLICK) {
        this.eventDispatcher?.dispatchEvent?.(
          new RoomObjectStateChangeEvent(RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE, this.object),
        );
      }
      super.mouseEvent(e, t);
    }
  }
};
