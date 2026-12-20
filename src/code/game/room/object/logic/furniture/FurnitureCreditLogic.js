var FurnitureCreditLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureCreditLogic");
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectWidgetRequestEvent.CREDITFURNI]);
  }
  initialize(xml) {
    super.initialize(xml);
    if (xml == null || this.object == null) return;
    let creditsXml = xml.child("credits");
    if (creditsXml.length() === 0) return;
    let [creditsNode] = creditsXml.toArray();
    if (creditsNode == null || !(creditsNode instanceof Object) || !("attribute" in creditsNode)) return;
    let creditValue = Number(creditsNode.attribute("value"));
    this.object.getModelController().setNumber(RoomObjectVariableEnum.FURNITURE_CREDIT_VALUE, creditValue);
  }
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {
    if (!(roomSpriteMouseEvent == null || roomGeometry == null || this.object == null)) {
      if (roomSpriteMouseEvent.type === FlashMouseEvent.DOUBLE_CLICK) {
        this.useObject();
        return;
      }
      super.mouseEvent(roomSpriteMouseEvent, roomGeometry);
    }
  }
  useObject() {
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.CREDITFURNI, this.object),
      );
    }
    super.useObject();
  }
};
