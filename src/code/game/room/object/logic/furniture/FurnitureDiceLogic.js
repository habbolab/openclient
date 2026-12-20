var FurnitureDiceLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureDiceLogic");
  }
  _allSpritesActivate = false;
  _activateSent = false;
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [
      RoomObjectFurnitureActionEvent.DICE_ACTIVATE,
      RoomObjectFurnitureActionEvent.DICE_OFF,
    ]);
  }
  initialize(xml) {
    super.initialize(xml);
    if (xml != null) {
      this._allSpritesActivate = xml.child("allspritesactivate").length() !== 0;
    }
  }
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {
    if (!(roomSpriteMouseEvent == null || roomGeometry == null || this.object == null)) {
      if (roomSpriteMouseEvent.type === FlashMouseEvent.DOUBLE_CLICK) {
        let eventType = null;
        if (this._allSpritesActivate) {
          if (!this._activateSent || this.object.getState(0) === 0 || this.object.getState(0) === 100) {
            eventType = RoomObjectFurnitureActionEvent.DICE_ACTIVATE;
            this._activateSent = true;
          } else {
            eventType = RoomObjectFurnitureActionEvent.DICE_OFF;
            this._activateSent = false;
          }
        } else {
          if (
            roomSpriteMouseEvent.spriteTag === "activate" ||
            this.object.getState(0) === 0 ||
            this.object.getState(0) === 100
          ) {
            eventType = RoomObjectFurnitureActionEvent.DICE_ACTIVATE;
          } else {
            if (roomSpriteMouseEvent.spriteTag === "deactivate") {
              eventType = RoomObjectFurnitureActionEvent.DICE_OFF;
            }
          }
        }
        if (eventType != null) {
          this.eventDispatcher?.dispatchEvent?.(new RoomObjectFurnitureActionEvent(eventType, this.object));
        }
        return;
      }
      super.mouseEvent(roomSpriteMouseEvent, roomGeometry);
    }
  }
};
