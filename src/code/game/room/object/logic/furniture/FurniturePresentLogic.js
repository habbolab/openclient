var FurniturePresentLogic = class FurniturePresentLogic extends FurnitureLogic {
  static {
    __name(this, "FurniturePresentLogic");
  }
  static MESSAGE = "MESSAGE";
  static PRODUCT_CODE = "PRODUCT_CODE";
  static PURCHASER_NAME = "PURCHASER_NAME";
  static PURCHASER_FIGURE = "PURCHASER_FIGURE";
  static TRUSTED_SENDER = "TRUSTED_SENDER";
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectWidgetRequestEvent.PRESENT]);
  }
  initialize(e) {
    super.initialize(e);
    if (e == null || this.object == null) return;
    let t = e.child("particlesystems");
    if (t.length() !== 0) {
      this.object.getModelController().setString(RoomObjectVariableEnum.FURNITURE_FIREWORKS_DATA, String(t));
    }
  }
  processUpdateMessage(e) {
    super.processUpdateMessage(e);
    let t = e instanceof RoomObjectDataUpdateMessage ? e : null;
    if (t?.data != null && this.object != null) {
      t.data.writeRoomObjectModel(this.object.getModelController());
      this.setObjectVariables();
    }
    let r = e instanceof RoomObjectModelDataUpdateMessage ? e : null;
    if (
      r != null &&
      r.numberKey === RoomObjectVariableEnum.FURNITURE_DISABLE_PICKING_ANIMATION &&
      this.object != null
    ) {
      this.object
        .getModelController()
        .setNumber(RoomObjectVariableEnum.FURNITURE_DISABLE_PICKING_ANIMATION, r.numberValue);
    }
  }
  mouseEvent(e, t) {
    if (!(e == null || t == null || this.object == null)) {
      switch (e.type) {
        case FlashMouseEvent.ROLL_OVER:
          this.eventDispatcher?.dispatchEvent?.(
            new RoomObjectFurnitureActionEvent(RoomObjectFurnitureActionEvent.CURSOR_REQUEST_BUTTON, this.object),
          );
          super.mouseEvent(e, t);
          return;
        case FlashMouseEvent.ROLL_OUT:
          this.eventDispatcher?.dispatchEvent?.(
            new RoomObjectFurnitureActionEvent(RoomObjectFurnitureActionEvent.CURSOR_REQUEST_ARROW, this.object),
          );
          super.mouseEvent(e, t);
          return;
        case FlashMouseEvent.DOUBLE_CLICK:
          this.useObject();
          return;
      }
      super.mouseEvent(e, t);
    }
  }
  useObject() {
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.PRESENT, this.object),
      );
    }
  }
  setObjectVariables() {
    if (this.object == null) return;
    let e = this.object.getModel();
    if (e == null) return;
    let t = new MapStuffData();
    t.initializeFromRoomObjectModel(e);
    let r = t.getValue(FurniturePresentLogic.MESSAGE);
    let a = e.getString(RoomObjectVariableEnum.FURNITURE_DATA);
    if (r == null && a != null) {
      this.object.getModelController().setString(RoomObjectVariableEnum.FURNITURE_DATA, a.slice(1));
    } else {
      this.object.getModelController().setString(RoomObjectVariableEnum.FURNITURE_DATA, r ?? "");
    }
    this.setObjectVariable(RoomObjectVariableEnum.FURNITURE_TYPE_ID, t.getValue(FurniturePresentLogic.PRODUCT_CODE));
    this.setObjectVariable(
      RoomObjectVariableEnum.FURNITURE_PURCHASER_NAME,
      t.getValue(FurniturePresentLogic.PURCHASER_NAME),
    );
    this.setObjectVariable(
      RoomObjectVariableEnum.FURNITURE_PURCHASER_FIGURE,
      t.getValue(FurniturePresentLogic.PURCHASER_FIGURE),
    );
    this.object
      .getModelController()
      .setNumber(
        RoomObjectVariableEnum.FURNITURE_TRUSTED_SENDER,
        t.getValue(FurniturePresentLogic.TRUSTED_SENDER) === "true" ? 1 : 0,
      );
  }
  setObjectVariable(e, t) {
    if (this.object != null && t != null) {
      this.object.getModelController().setString(e, t);
    }
  }
};
