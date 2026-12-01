function getObjectTileSize(i) {
  return {
    width: toPositiveInt(i.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_X)),
    height: toPositiveInt(i.getNumber(RoomObjectVariableEnum.FURNITURE_SIZE_Y)),
  };
}
__name(getObjectTileSize, "getObjectTileSize");
