var FurnitureSongDiskLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureSongDiskLogic");
  }
  processUpdateMessage(e) {
    super.processUpdateMessage(e);
    if (
      this.object != null &&
      this.object.getModelController().getNumber(RoomObjectVariableEnum.FURNITURE_REAL_ROOM_OBJECT) === 1
    ) {
      let t = this.object.getModelController().getString(RoomObjectVariableEnum.FURNITURE_EXTRAS);
      let r = Number.parseInt(t, 10) || 0;
      this.object
        .getModelController()
        .setString(
          RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM,
          RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_SONGDISK + r,
        );
    }
  }
};
