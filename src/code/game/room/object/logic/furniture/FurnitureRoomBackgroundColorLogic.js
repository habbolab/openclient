var FurnitureRoomBackgroundColorLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureRoomBackgroundColorLogic");
  }
  _roomColorUpdated = false;
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [
      RoomObjectWidgetRequestEvent.BACKGROUND_COLOR,
      RoomObjectHSLColorEnableEvent.ROOM_BACKGROUND_COLOR,
    ]);
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    let dataUpdateMessage =
      roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    if (dataUpdateMessage != null && dataUpdateMessage.data != null && this.object != null) {
      dataUpdateMessage.data.writeRoomObjectModel(this.object.getModelController());
      if (this.object.getModelController().getNumber(RoomObjectVariableEnum.FURNITURE_REAL_ROOM_OBJECT) === 1) {
        this.setupObject();
      }
    }
  }
  dispose() {
    if (this._roomColorUpdated && this.object != null) {
      if (this.object.getModelController().getNumber(RoomObjectVariableEnum.FURNITURE_REAL_ROOM_OBJECT) === 1) {
        this.eventDispatcher?.dispatchEvent?.(
          new RoomObjectHSLColorEnableEvent(
            RoomObjectHSLColorEnableEvent.ROOM_BACKGROUND_COLOR,
            this.object,
            false,
            0,
            0,
            0,
          ),
        );
      }
      this._roomColorUpdated = false;
    }
    super.dispose();
  }
  mouseEvent(roomSpriteMouseEvent, roomGeometry) {
    if (!(roomSpriteMouseEvent == null || roomGeometry == null || this.object == null)) {
      if (roomSpriteMouseEvent.type === FlashMouseEvent.DOUBLE_CLICK) {
        this.eventDispatcher?.dispatchEvent?.(
          new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.BACKGROUND_COLOR, this.object),
        );
        return;
      }
      super.mouseEvent(roomSpriteMouseEvent, roomGeometry);
    }
  }
  setupObject() {
    if (this.object == null) return;
    let model = this.object.getModel();
    if (model == null) return;
    let intArrayStuffData = new IntArrayStuffData();
    intArrayStuffData.initializeFromRoomObjectModel(model);
    let value = intArrayStuffData.getValue(0);
    let hue = intArrayStuffData.getValue(1);
    let saturation = intArrayStuffData.getValue(2);
    let lightness = intArrayStuffData.getValue(3);
    if (value > -1 && hue > -1 && saturation > -1 && lightness > -1) {
      let modelController = this.object.getModelController();
      modelController.setNumber(RoomObjectVariableEnum.FURNITURE_ROOM_BACKGROUND_COLOR_HUE, hue);
      modelController.setNumber(RoomObjectVariableEnum.FURNITURE_ROOM_BACKGROUND_COLOR_SATURATION, saturation);
      modelController.setNumber(RoomObjectVariableEnum.FURNITURE_ROOM_BACKGROUND_COLOR_LIGHTNESS, lightness);
      this.object.setState(value, 0);
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectHSLColorEnableEvent(
          RoomObjectHSLColorEnableEvent.ROOM_BACKGROUND_COLOR,
          this.object,
          !!value,
          hue,
          saturation,
          lightness,
        ),
      );
      this._roomColorUpdated = true;
    }
  }
};
