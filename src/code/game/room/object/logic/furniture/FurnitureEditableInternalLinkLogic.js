var FurnitureEditableInternalLinkLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureEditableInternalLinkLogic");
  }
  _showStateOnceRendered = false;
  _updateCount = 0;
  initialize(xml) {
    super.initialize(xml);
    if (xml == null) return;
    let actions = xml.child("action");
    if (actions.length() !== 0) {
      let [action] = actions.toArray();
      if (action != null && action instanceof Object && "attribute" in action) {
        this._showStateOnceRendered = String(action.attribute("startState")) === "1";
      }
    }
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectWidgetRequestEvent.INTERNAL_LINK]);
  }
  update(time) {
    super.update(time);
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
  setAnimationState(state) {
    if (this.object == null) return;
    this.object.getModelController()?.setNumber(RoomObjectVariableEnum.FURNITURE_AUTOMATIC_STATE_INDEX, state, false);
  }
};
