var FurnitureInternalLinkLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureInternalLinkLogic");
  }
  _showStateOnceRendered = false;
  _updateCount = 0;
  initialize(e) {
    super.initialize(e);
    if (e == null || this.object == null) return;
    let t = e.child("action");
    if (t.length() !== 0) {
      let [r] = t.toArray();
      if (r == null || !(r instanceof Object) || !("attribute" in r)) return;
      let a = r;
      this.object
        .getModelController()
        .setString(RoomObjectVariableEnum.FURNITURE_INTERNAL_LINK, String(a.attribute("link")));
      if (String(a.attribute("startState")) === "1") {
        this._showStateOnceRendered = true;
      }
    }
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectWidgetRequestEvent.INTERNAL_LINK]);
  }
  useObject() {
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.INTERNAL_LINK, this.object),
      );
    }
  }
  update(e) {
    super.update(e);
    if (this._showStateOnceRendered) {
      this._updateCount++;
      if (this._updateCount === 20) {
        this.setAnimationState(1);
      }
    }
  }
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {
    if (
      roomSpriteMouseEvent != null &&
      roomSpriteMouseEvent.type === FlashMouseEvent.DOUBLE_CLICK &&
      this._showStateOnceRendered
    ) {
      this.setAnimationState(0);
    }
    super.mouseEvent(roomSpriteMouseEvent, roomGeometry);
  }
  setAnimationState(e) {
    if (this.object == null) return;
    this.object.getModelController()?.setNumber(RoomObjectVariableEnum.FURNITURE_AUTOMATIC_STATE_INDEX, e, false);
  }
};
