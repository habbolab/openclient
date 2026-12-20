var FurnitureInternalLinkLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureInternalLinkLogic");
  }
  _showStateOnceRendered = false;
  _updateCount = 0;
  initialize(xml) {
    super.initialize(xml);
    if (xml == null || this.object == null) return;
    let actionNodes = xml.child("action");
    if (actionNodes.length() !== 0) {
      let [actionNode] = actionNodes.toArray();
      if (actionNode == null || !(actionNode instanceof Object) || !("attribute" in actionNode)) return;
      let actionElement = actionNode;
      this.object
        .getModelController()
        .setString(RoomObjectVariableEnum.FURNITURE_INTERNAL_LINK, String(actionElement.attribute("link")));
      if (String(actionElement.attribute("startState")) === "1") {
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
  update(time) {
    super.update(time);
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
  setAnimationState(state) {
    if (this.object == null) return;
    this.object.getModelController()?.setNumber(RoomObjectVariableEnum.FURNITURE_AUTOMATIC_STATE_INDEX, state, false);
  }
};
