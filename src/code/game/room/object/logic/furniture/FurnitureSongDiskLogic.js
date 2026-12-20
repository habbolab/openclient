var FurnitureSongDiskLogic = class extends FurnitureLogic {
  static {
    __name(this, "FurnitureSongDiskLogic");
  }
  processUpdateMessage(roomObjectUpdateMessage) {
    super.processUpdateMessage(roomObjectUpdateMessage);
    if (
      this.object != null &&
      this.object.getModelController().getNumber(RoomObjectVariableEnum.FURNITURE_REAL_ROOM_OBJECT) === 1
    ) {
      let string = this.object.getModelController().getString(RoomObjectVariableEnum.FURNITURE_EXTRAS);
      let songId = Number.parseInt(string, 10) || 0;
      this.object
        .getModelController()
        .setString(
          RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM,
          RoomWidgetInfostandExtraParamEnum.INFOSTAND_EXTRAPARAM_SONGDISK + songId,
        );
    }
  }
};
