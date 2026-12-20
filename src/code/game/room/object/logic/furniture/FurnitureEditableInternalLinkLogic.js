var FurnitureEditableInternalLinkLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureEditableInternalLinkLogic");
  }
  _showStateOnceRendered = false;
  _updateCount = 0;
  initialize(e) {
    super.initialize(e);
    if (e == null) return;
    let t = e.child("action");
    if (t.length() !== 0) {
      let [r] = t.toArray();
      if (r != null && r instanceof Object && "attribute" in r) {
        this._showStateOnceRendered = String(r.attribute("startState")) === "1";
      }
    }
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectWidgetRequestEvent.INTERNAL_LINK]);
  }
  update(e) {
    super.update(e);
    if (this._showStateOnceRendered) {
      this._updateCount++;
      if (this._updateCount > 20) {
        this.setAnimationState(1);
        this._showStateOnceRendered = false;
      }
    }
  }
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {
    if (roomSpriteMouseEvent != null && roomSpriteMouseEvent.type === FlashMouseEvent.DOUBLE_CLICK) {
      this.setAnimationState(0);
    }
    super.mouseEvent(roomSpriteMouseEvent, roomGeometry);
  }
  useObject() {
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.INTERNAL_LINK, this.object),
      );
    }
  }
  setAnimationState(e) {
    if (this.object == null) return;
    this.object.getModelController()?.setNumber(RoomObjectVariableEnum.FURNITURE_AUTOMATIC_STATE_INDEX, e, false);
  }
};
