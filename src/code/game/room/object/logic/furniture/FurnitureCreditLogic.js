var FurnitureCreditLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureCreditLogic");
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectWidgetRequestEvent.CREDITFURNI]);
  }
  initialize(e) {
    super.initialize(e);
    if (e == null || this.object == null) return;
    let t = e.child("credits");
    if (t.length() === 0) return;
    let [r] = t.toArray();
    if (r == null || !(r instanceof Object) || !("attribute" in r)) return;
    let a = Number(r.attribute("value"));
    this.object.getModelController().setNumber(RoomObjectVariableEnum.FURNITURE_CREDIT_VALUE, a);
  }
  mouseEvent(e, t) {
    if (!(e == null || t == null || this.object == null)) {
      if (e.type === FlashMouseEvent.DOUBLE_CLICK) {
        this.useObject();
        return;
      }
      super.mouseEvent(e, t);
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
