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
    let t = roomObjectUpdateMessage instanceof RoomObjectDataUpdateMessage ? roomObjectUpdateMessage : null;
    if (t != null) {
      if (t.data != null && this.object != null) {
        let legacyString = t.data.getLegacyString();
        if (this.object.getModelController().getNumber(RoomObjectVariableEnum.FURNITURE_REAL_ROOM_OBJECT) === 1) {
          this.dispatchColorUpdateEvent(legacyString);
        }
        super.processUpdateMessage(new RoomObjectDataUpdateMessage(this.readState(legacyString), t.data));
      }
      return;
    }
    super.processUpdateMessage(roomObjectUpdateMessage);
  }
  update(e) {
    super.update(e);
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
  dispatchColorUpdateEvent(e) {
    if (e == null || this.eventDispatcher == null || this.object == null) return;
    let t = e.split(",");
    if (t.length < 5) return;
    let r = this.readState(e);
    let a = Number.parseInt(t[1] ?? "", 10);
    let s = Number.parseInt(t[2] ?? "", 10);
    let o = Number.parseInt((t[3] ?? "#FFFFFF").slice(1), 16);
    let d = Number.parseInt(t[4] ?? "", 10);
    if (r === 0) {
      o = 16777215;
      d = 255;
    }
    let c = r > 0 && t[5]?.toLowerCase() === "true";
    this.eventDispatcher.dispatchEvent?.(new RoomObjectDimmerStateUpdateEvent(this.object, r, a, s, o, d, c));
    this._roomColorUpdated = true;
  }
  readState(e) {
    if (e == null) return 0;
    let t = e.split(",");
    return t.length >= 5 ? Number.parseInt(t[0] ?? "", 10) - 1 : 0;
  }
};
