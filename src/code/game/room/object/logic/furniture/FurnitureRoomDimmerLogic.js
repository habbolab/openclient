var FurnitureRoomDimmerLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureRoomDimmerLogic");
  }
  _roomColorUpdated = false;
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [
      RoomObjectWidgetRequestEvent.DIMMER,
      RoomObjectWidgetRequestEvent.REMOVE_DIMMER,
      RoomObjectDimmerStateUpdateEvent.DIMMER_STATE,
    ]);
  }
  useObject() {
    if (this.eventDispatcher != null && this.object != null) {
      this.eventDispatcher.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.DIMMER, this.object),
      );
    }
  }
  dispose() {
    if (
      this._roomColorUpdated &&
      this.eventDispatcher != null &&
      this.object != null &&
      this.object.getModelController().getNumber(RoomObjectVariableEnum.FURNITURE_REAL_ROOM_OBJECT) === 1
    ) {
      this.eventDispatcher.dispatchEvent?.(new RoomObjectDimmerStateUpdateEvent(this.object, 0, 1, 1, 16777215, 255));
      this.eventDispatcher.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.REMOVE_DIMMER, this.object),
      );
      this._roomColorUpdated = false;
    }
    super.dispose();
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    let dataUpdateMessage =
      roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    if (dataUpdateMessage != null) {
      if (dataUpdateMessage.data != null && this.object != null) {
        let legacyString = dataUpdateMessage.data.getLegacyString();
        if (this.object.getModelController().getNumber(RoomObjectVariableEnum.FURNITURE_REAL_ROOM_OBJECT) === 1) {
          this.dispatchColorUpdateEvent(legacyString);
        }
        super.processUpdateMessage(
          new RoomObjectDataUpdateMessage(this.readState(legacyString), dataUpdateMessage.data),
        );
      }
      return;
    }
    super.processUpdateMessage(roomObjectUpdateMessage);
  }
  update(time) {
    super.update(time);
    if (
      this.object != null &&
      this.object.getModelController().getNumber(RoomObjectVariableEnum.FURNITURE_REAL_ROOM_OBJECT) === 1
    ) {
      let string = this.object.getModelController().getString(RoomObjectVariableEnum.FURNITURE_DATA);
      if (string != null && string.length > 0) {
        this.object.getModelController().setString(RoomObjectVariableEnum.FURNITURE_DATA, "");
        this.dispatchColorUpdateEvent(string);
      }
    }
  }
  dispatchColorUpdateEvent(data) {
    if (data == null || this.eventDispatcher == null || this.object == null) return;
    let parts = data.split(",");
    if (parts.length < 5) return;
    let state = this.readState(data);
    let presetId = Number.parseInt(parts[1] ?? "", 10);
    let effectId = Number.parseInt(parts[2] ?? "", 10);
    let color = Number.parseInt((parts[3] ?? "#FFFFFF").slice(1), 16);
    let brightness = Number.parseInt(parts[4] ?? "", 10);
    if (state === 0) {
      color = 16777215;
      brightness = 255;
    }
    let dimmerLighting = state > 0 && parts[5]?.toLowerCase() === "true";
    this.eventDispatcher.dispatchEvent?.(
      new RoomObjectDimmerStateUpdateEvent(this.object, state, presetId, effectId, color, brightness, dimmerLighting),
    );
    this._roomColorUpdated = true;
  }
  readState(data) {
    if (data == null) return 0;
    let parts = data.split(",");
    return parts.length >= 5 ? Number.parseInt(parts[0] ?? "", 10) - 1 : 0;
  }
};
