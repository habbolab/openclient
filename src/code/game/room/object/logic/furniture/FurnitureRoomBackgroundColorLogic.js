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
  processUpdateMessage(e) {
    super.processUpdateMessage(e);
    let t = e instanceof RoomObjectDataUpdateMessage ? e : null;
    if (t != null && t.data != null && this.object != null) {
      t.data.writeRoomObjectModel(this.object.getModelController());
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
  mouseEvent(e, t) {
    if (!(e == null || t == null || this.object == null)) {
      if (e.type === FlashMouseEvent.DOUBLE_CLICK) {
        this.eventDispatcher?.dispatchEvent?.(
          new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.BACKGROUND_COLOR, this.object),
        );
        return;
      }
      super.mouseEvent(e, t);
    }
  }
  setupObject() {
    if (this.object == null) return;
    let e = this.object.getModel();
    if (e == null) return;
    let t = new IntArrayStuffData();
    t.initializeFromRoomObjectModel(e);
    let r = t.getValue(0);
    let a = t.getValue(1);
    let s = t.getValue(2);
    let o = t.getValue(3);
    if (r > -1 && a > -1 && s > -1 && o > -1) {
      let d = this.object.getModelController();
      d.setNumber(RoomObjectVariableEnum.FURNITURE_ROOM_BACKGROUND_COLOR_HUE, a);
      d.setNumber(RoomObjectVariableEnum.FURNITURE_ROOM_BACKGROUND_COLOR_SATURATION, s);
      d.setNumber(RoomObjectVariableEnum.FURNITURE_ROOM_BACKGROUND_COLOR_LIGHTNESS, o);
      this.object.setState(r, 0);
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectHSLColorEnableEvent(
          RoomObjectHSLColorEnableEvent.ROOM_BACKGROUND_COLOR,
          this.object,
          !!r,
          a,
          s,
          o,
        ),
      );
      this._roomColorUpdated = true;
    }
  }
};
