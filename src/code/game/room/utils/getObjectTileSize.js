function getObjectTileSize(model) {
  return {
    width: toPositiveInt(model.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_X)),
    height: toPositiveInt(model.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Y)),
  };
}
__name(getObjectTileSize, "getObjectTileSize");
