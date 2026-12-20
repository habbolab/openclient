var FurnitureAreaHideLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureAreaHideLogic");
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectWidgetRequestEvent.HIDE_AREA]);
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    let t = roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    if (t != null && t.data != null && this.object != null) {
      t.data.writeRoomObjectModel(this.object.getModelController());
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
        let r = null;
        if (roomSpriteMouseEvent.spriteTag === "turn_on" || roomSpriteMouseEvent.spriteTag === "turn_off") {
          r = new RoomObjectStateChangeEvent(RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE, this.object);
        } else {
          r = new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.HIDE_AREA, this.object);
        }
        this.eventDispatcher?.dispatchEvent?.(r);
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
    let d = intArrayStuffData.getValue(3);
    let c = intArrayStuffData.getValue(4);
    let f = intArrayStuffData.getValue(5) === 1;
    let l = intArrayStuffData.getValue(6) === 1;
    let b = intArrayStuffData.getValue(7) === 1;
    modelController.setNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_ROOT_X, value2);
    modelController.setNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_ROOT_Y, value3);
    modelController.setNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_WIDTH, d);
    modelController.setNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_LENGTH, c);
    modelController.setNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_INVISIBILITY, f ? 1 : 0);
    modelController.setNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_WALL_ITEMS, l ? 1 : 0);
    modelController.setNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_INVERT, b ? 1 : 0);
    this.object.setState(value, 0);
  }
};
