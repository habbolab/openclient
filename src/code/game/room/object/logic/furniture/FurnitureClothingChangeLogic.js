var FurnitureClothingChangeLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureClothingChangeLogic");
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectWidgetRequestEvent.CLOTHING_CHANGE]);
  }
  initialize(e) {
    super.initialize(e);
    let t = this.object?.getModel()?.getString(RoomObjectVariableEnum.FURNITURE_DATA) ?? "";
    this.updateClothingData(t);
  }
  processUpdateMessage(e) {
    super.processUpdateMessage(e);
    let t = e instanceof RoomObjectDataUpdateMessage ? e : null;
    if (t?.data != null) {
      this.updateClothingData(t.data.getLegacyString());
    }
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
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.CLOTHING_CHANGE, this.object),
      );
    }
  }
  updateClothingData(e) {
    if (this.object == null || e.length === 0) return;
    let t = e.split(",");
    let r = this.object.getModelController();
    if (t.length > 0) {
      r.setString(RoomObjectVariableEnum.FURNITURE_CLOTHING_BOY, t[0]);
    }
    if (t.length > 1) {
      r.setString(RoomObjectVariableEnum.FURNITURE_CLOTHING_GIRL, t[1]);
    }
  }
};
