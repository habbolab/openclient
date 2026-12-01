var FurnitureAreaHideLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureAreaHideLogic");
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectWidgetRequestEvent.HIDE_AREA]);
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
  useObject() {
    if (this.object != null) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.HIDE_AREA, this.object),
      );
    }
  }
  mouseEvent(e, t) {
    if (!(e == null || t == null || this.object == null)) {
      if (e.type === FlashMouseEvent.DOUBLE_CLICK) {
        let r = null;
        if (e.spriteTag === "turn_on" || e.spriteTag === "turn_off") {
          r = new RoomObjectStateChangeEvent(RoomObjectStateChangeEvent.ROOM_OBJECT_STATE_CHANGE, this.object);
        } else {
          r = new RoomObjectWidgetRequestEvent(RoomObjectWidgetRequestEvent.HIDE_AREA, this.object);
        }
        this.eventDispatcher?.dispatchEvent?.(r);
        return;
      }
      super.mouseEvent(e, t);
    }
  }
  setupObject() {
    if (this.object == null) return;
    let e = this.object.getModelController();
    let t = new IntArrayStuffData();
    let r = this.object.getModel();
    if (r == null) return;
    t.initializeFromRoomObjectModel(r);
    let a = t.getValue(0);
    let s = t.getValue(1);
    let o = t.getValue(2);
    let d = t.getValue(3);
    let c = t.getValue(4);
    let f = t.getValue(5) === 1;
    let l = t.getValue(6) === 1;
    let b = t.getValue(7) === 1;
    e.setNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_ROOT_X, s);
    e.setNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_ROOT_Y, o);
    e.setNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_WIDTH, d);
    e.setNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_LENGTH, c);
    e.setNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_INVISIBILITY, f ? 1 : 0);
    e.setNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_WALL_ITEMS, l ? 1 : 0);
    e.setNumber(RoomObjectVariableEnum.FURNITURE_AREA_HIDE_INVERT, b ? 1 : 0);
    this.object.setState(a, 0);
  }
};
