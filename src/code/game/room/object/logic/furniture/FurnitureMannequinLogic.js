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
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    let dataUpdateMessage =
      roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    if (dataUpdateMessage != null && dataUpdateMessage.data != null && this.object != null) {
      dataUpdateMessage.data.writeRoomObjectModel(this.object.getModelController());
      this.setObjectVariables();
    }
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
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.MANNEQUIN, this.object),
      );
    }
  }
  setObjectVariables() {
    if (this.object == null) return;
    let model = this.object.getModel();
    if (model == null) return;
    let mapStuffData = new MapStuffData();
    mapStuffData.initializeFromRoomObjectModel(model);
    let modelController = this.object.getModelController();
    modelController.setString(
      RoomObjectVariableEnum.FURNITURE_MANNEQUIN_GENDER,
      mapStuffData.getValue(FurnitureMannequinLogic.KEY_GENDER) ?? "",
    );
    modelController.setString(
      RoomObjectVariableEnum.FURNITURE_MANNEQUIN_FIGURE,
      mapStuffData.getValue(FurnitureMannequinLogic.KEY_FIGURE) ?? "",
    );
    modelController.setString(
      RoomObjectVariableEnum.FURNITURE_MANNEQUIN_NAME,
      mapStuffData.getValue(FurnitureMannequinLogic.KEY_OUTFIT_NAME) ?? "",
    );
  }
};
