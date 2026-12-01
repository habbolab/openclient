var FurnitureCrackableLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureCrackableLogic");
  }
  processUpdateMessage(e) {
    super.processUpdateMessage(e);
    if (
      this.object != null &&
      this.object.getModelController().getNumber(RoomObjectVariableEnum.FURNITURE_REAL_ROOM_OBJECT) === 1
    ) {
      this.object
        .getModelController()
        .setString(
          RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM,
          RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_CRACKABLE_FURNI,
        );
    }
  }
};
