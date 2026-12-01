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
  initialize(e) {
    super.initialize(e);
    if (e != null) {
      this._allSpritesActivate = e.child("allspritesactivate").length() !== 0;
    }
  }
  mouseEvent(e, t) {
    if (!(e == null || t == null || this.object == null)) {
      if (e.type === FlashMouseEvent.DOUBLE_CLICK) {
        let r = null;
        if (this._allSpritesActivate) {
          if (!this._activateSent || this.object.getState(0) === 0 || this.object.getState(0) === 100) {
            r = RoomObjectFurnitureActionEvent.DICE_ACTIVATE;
            this._activateSent = true;
          } else {
            r = RoomObjectFurnitureActionEvent.DICE_OFF;
            this._activateSent = false;
          }
        } else {
          if (e.spriteTag === "activate" || this.object.getState(0) === 0 || this.object.getState(0) === 100) {
            r = RoomObjectFurnitureActionEvent.DICE_ACTIVATE;
          } else {
            if (e.spriteTag === "deactivate") {
              r = RoomObjectFurnitureActionEvent.DICE_OFF;
            }
          }
        }
        if (r != null) {
          this.eventDispatcher?.dispatchEvent?.(new RoomObjectFurnitureActionEvent(r, this.object));
        }
        return;
      }
      super.mouseEvent(e, t);
    }
  }
};
