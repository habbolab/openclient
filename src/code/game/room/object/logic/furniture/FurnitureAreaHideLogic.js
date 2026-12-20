var FurnitureAreaHideLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureAreaHideLogic");
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectWidgetRequestEvent.HIDE_AREA]);
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    let dataMessage = roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    if (dataMessage != null && dataMessage.data != null && this.object != null) {
      dataMessage.data.writeRoomObjectModel(this.object.getModelController());
      if (this.object.getModelController().getNumber(RoomObjectVariableEnum.FURNITURE_REAL_ROOM_OBJECT) === 1) {
        this.setupObject();
      }
    }
  }
  useObject() {
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.HIDE_AREA, this.object),
      );
    }
  }
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {
    if (!(roomSpriteMouseEvent == null || roomGeometry == null || this.object == null)) {
      if (roomSpriteMouseEvent.type === FlashMouseEvent.DOUBLE_CLICK) {
        let requestEvent = null;
        if (roomSpriteMouseEvent.spriteTag === "turn_on" || roomSpriteMouseEvent.spriteTag === "turn_off") {
          requestEvent = new RoomObjectStateChangeEvent(
            RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE,
            this.object,
          );
        } else {
          requestEvent = new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.HIDE_AREA, this.object);
        }
        this.eventDispatcher?.dispatchEvent?.(requestEvent);
        return;
      }
      super.mouseEvent(roomSpriteMouseEvent, roomGeometry);
    }
  }
  setupObject() {
    if (this.object == null) return;
    let modelController = this.object.getModelController();
    let intArrayStuffData = new IntArrayStuffData();
    let model = this.object.getModel();
    if (model == null) return;
    intArrayStuffData.initializeFromRoomObjectModel(model);
    let value = intArrayStuffData.getValue(0);
    let value2 = intArrayStuffData.getValue(1);
    let value3 = intArrayStuffData.getValue(2);
    let width = intArrayStuffData.getValue(3);
    let length = intArrayStuffData.getValue(4);
    let invisibility = intArrayStuffData.getValue(5) === 1;
    let wallItems = intArrayStuffData.getValue(6) === 1;
    let invert = intArrayStuffData.getValue(7) === 1;
    modelController.setNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_ROOT_X, value2);
    modelController.setNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_ROOT_Y, value3);
    modelController.setNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_WIDTH, width);
    modelController.setNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_LENGTH, length);
    modelController.setNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_INVISIBILITY, invisibility ? 1 : 0);
    modelController.setNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_WALL_ITEMS, wallItems ? 1 : 0);
    modelController.setNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_INVERT, invert ? 1 : 0);
    this.object.setState(value, 0);
  }
};
