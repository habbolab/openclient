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
  initialize(xml) {
    super.initialize(xml);
    if (xml == null || this.object == null) return;
    let particleSystems = xml.child("particlesystems");
    if (particleSystems.length() !== 0) {
      this.object
        .getModelController()
        .setString(RoomObjectVariableEnum.FURNITURE_FIREWORKS_DATA, String(particleSystems));
    }
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    let dataUpdateMessage =
      roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    if (dataUpdateMessage?.data != null && this.object != null) {
      dataUpdateMessage.data.writeRoomObjectModel(this.object.getModelController());
      this.setObjectVariables();
    }
    let modelDataUpdateMessage =
      roomObjectUpdateMessage instanceof RoomObjectModelDataUpdateMessage ? roomObjectUpdateMessage : null;
    if (
      modelDataUpdateMessage != null &&
      modelDataUpdateMessage.numberKey === RoomObjectVariableEnum.FURNITURE_DISABLE_PICKING_ANIMATION &&
      this.object != null
    ) {
      this.object
        .getModelController()
        .setNumber(RoomObjectVariableEnum.FURNITURE_DISABLE_PICKING_ANIMATION, modelDataUpdateMessage.numberValue);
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
  setObjectVariable(key, value) {
    if (this.object != null && value != null) {
      this.object.getModelController().setString(key, value);
    }
  }
};
