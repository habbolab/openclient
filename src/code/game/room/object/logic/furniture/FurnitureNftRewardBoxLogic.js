var FurnitureNftRewardBoxLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureNftRewardBoxLogic");
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectFurnitureActionEvent.NFT_REWARD_BOX]);
  }
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {
    if (!(roomSpriteMouseEvent == null || roomGeometry == null || this.object == null)) {
      if (roomSpriteMouseEvent.type === FlashMouseEvent.DOUBLE_CLICK) {
        if (!this.hasBeenOpened) {
          this.useObject();
        }
        return;
      }
      super.mouseEvent(roomSpriteMouseEvent, roomGeometry);
    }
  }
  useObject() {
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectFurnitureActionEvent(RoomObjectFurnitureActionEvent.NFT_REWARD_BOX, this.object),
      );
    }
  }
  get hasBeenOpened() {
    return (this.object?.getState(0) ?? 0) !== 0;
  }
};
