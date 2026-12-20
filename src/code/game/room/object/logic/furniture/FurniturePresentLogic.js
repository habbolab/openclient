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
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    let t = roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    if (t?.data != null && this.object != null) {
      t.data.writeRoomObjectModel(this.object.getModelController());
      this.setObjectVariables();
    }
    let r = roomObjectUpdateMessage instanceof RoomObjectModelDataUpdateMessage ? roomObjectUpdateMessage : null;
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
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {
    if (!(roomSpriteMouseEvent == null || roomGeometry == null || this.object == null)) {
      switch (roomSpriteMouseEvent.type) {
        case FlashMouseEvent.ROLL_OVER:
          this.eventDispatcher?.dispatchEvent?.(
            new RoomObjectFurnitureActionEvent(RoomObjectFurnitureActionEvent.CURSOR_REQUEST_BUTTON, this.object),
          );
          super.mouseEvent(roomSpriteMouseEvent, roomGeometry);
          return;
        case FlashMouseEvent.ROLL_OUT:
          this.eventDispatcher?.dispatchEvent?.(
            new RoomObjectFurnitureActionEvent(RoomObjectFurnitureActionEvent.CURSOR_REQUEST_ARROW, this.object),
          );
          super.mouseEvent(roomSpriteMouseEvent, roomGeometry);
          return;
        case FlashMouseEvent.DOUBLE_CLICK:
          this.useObject();
          return;
      }
      super.mouseEvent(roomSpriteMouseEvent, roomGeometry);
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
    let model = this.object.getModel();
    if (model == null) return;
    let mapStuffData = new MapStuffData();
    mapStuffData.initializeFromRoomObjectModel(model);
    let value = mapStuffData.getValue(FurniturePresentLogic.MESSAGE);
    let string = model.getString(RoomObjectVariableEnum.FURNITURE_DATA);
    if (value == null && string != null) {
      this.object.getModelController().setString(RoomObjectVariableEnum.FURNITURE_DATA, string.slice(1));
    } else {
      this.object.getModelController().setString(RoomObjectVariableEnum.FURNITURE_DATA, value ?? "");
    }
    this.setObjectVariable(
      RoomObjectVariableEnum.FURNITURE_TYPE_ID,
      mapStuffData.getValue(FurniturePresentLogic.PRODUCT_CODE),
    );
    this.setObjectVariable(
      RoomObjectVariableEnum.FURNITURE_PURCHASER_NAME,
      mapStuffData.getValue(FurniturePresentLogic.PURCHASER_NAME),
    );
    this.setObjectVariable(
      RoomObjectVariableEnum.FURNITURE_PURCHASER_FIGURE,
      mapStuffData.getValue(FurniturePresentLogic.PURCHASER_FIGURE),
    );
    this.object
      .getModelController()
      .setNumber(
        RoomObjectVariableEnum.FURNITURE_TRUSTED_SENDER,
        mapStuffData.getValue(FurniturePresentLogic.TRUSTED_SENDER) === "true" ? 1 : 0,
      );
  }
  setObjectVariable(e, t) {
    if (this.object != null && t != null) {
      this.object.getModelController().setString(e, t);
    }
  }
};
