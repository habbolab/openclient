var FurnitureMannequinLogic = class FurnitureMannequinLogic extends FurnitureLogic {
  static {
    __name(this, "FurnitureMannequinLogic");
  }
  static KEY_GENDER = "GENDER";
  static KEY_FIGURE = "FIGURE";
  static KEY_OUTFIT_NAME = "OUTFIT_NAME";
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectWidgetRequestEvent.MANNEQUIN]);
  }
  processUpdateMessage(e) {
    super.processUpdateMessage(e);
    let t = e instanceof RoomObjectDataUpdateMessage ? e : null;
    if (t != null && t.data != null && this.object != null) {
      t.data.writeRoomObjectModel(this.object.getModelController());
      this.setObjectVariables();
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
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.MANNEQUIN, this.object),
      );
    }
  }
  setObjectVariables() {
    if (this.object == null) return;
    let e = this.object.getModel();
    if (e == null) return;
    let t = new MapStuffData();
    t.initializeFromRoomObjectModel(e);
    let r = this.object.getModelController();
    r.setString(
      RoomObjectVariableEnum.FURNITURE_MANNEQUIN_GENDER,
      t.getValue(FurnitureMannequinLogic.KEY_GENDER) ?? "",
    );
    r.setString(
      RoomObjectVariableEnum.FURNITURE_MANNEQUIN_FIGURE,
      t.getValue(FurnitureMannequinLogic.KEY_FIGURE) ?? "",
    );
    r.setString(
      RoomObjectVariableEnum.FURNITURE_MANNEQUIN_NAME,
      t.getValue(FurnitureMannequinLogic.KEY_OUTFIT_NAME) ?? "",
    );
  }
};
