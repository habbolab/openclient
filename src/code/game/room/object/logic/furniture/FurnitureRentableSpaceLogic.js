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
  update(time) {
    super.update(time);
    if (this.object == null) return;
    let model = this.object.getModel();
    if (model == null) return;
    if (!model.hasNumber(RoomObjectVariableEnum.SESSION_CURRENT_USER_ID)) {
      this.eventDispatcher?.dispatchEvent?.(
        new RoomObjectDataRequestEvent(RoomObjectDataRequestEvent.CURRENT_USER_ID, this.object),
      );
    }
    let value = model.getStringToStringMap(RoomObjectVariableEnum.FURNITURE_DATA)?.getValue("renterId");
    let number = model.getNumber(RoomObjectVariableEnum.SESSION_CURRENT_USER_ID);
    if (value != null) {
      this.object.setState(Number(value) === number ? 2 : 1, 0);
    } else {
      this.object.setState(0, 0);
    }
  }
};
