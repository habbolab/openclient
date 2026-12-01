var FurnitureRentableSpaceLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureRentableSpaceLogic");
  }
  get widget() {
    return RoomWidgetEnum.RENTABLESPACE;
  }
  getEventTypes() {
    return this.getAllEventTypes(super.getEventTypes(), [RoomObjectDataRequestEvent.CURRENT_USER_ID]);
  }
  update(e) {
    super.update(e);
    if (this.object == null) return;
    let t = this.object.getModel();
    if (t == null) return;
    if (!t.hasNumber(RoomObjectVariableEnum.SESSION_CURRENT_USER_ID)) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectDataRequestEvent(RoomObjectDataRequestEvent.CURRENT_USER_ID, this.object),
      );
    }
    let r = t.getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA)?.getValue("renterId");
    let a = t.getNumber(RoomObjectVariableEnum.SESSION_CURRENT_USER_ID);
    if (r != null) {
      this.object.setState(Number(r) === a ? 2 : 1, 0);
    } else {
      this.object.setState(0, 0);
    }
  }
};
