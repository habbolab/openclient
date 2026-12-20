var FurnitureRoomBillboardVisualization = class extends FurnitureRoomBrandingVisualization {
  static {
    __name(this, "FurnitureRoomBillboardVisualization");
  }
  getAdClickUrl(roomObjectModel) {
    return roomObjectModel.getString(RoomObjectVariableEnum.FURNITURE_BRANDING_URL);
  }
  getSpriteXOffset(scale, direction, layerId) {
    return super.getSpriteXOffset(scale, direction, layerId) + this._brandingOffsetX;
  }
  getSpriteYOffset(scale, direction, layerId) {
    return super.getSpriteYOffset(scale, direction, layerId) + this._brandingOffsetY;
  }
  getSpriteZOffset(scale, direction, layerId) {
    return super.getSpriteZOffset(scale, direction, layerId) + this._brandingOffsetZ * -1;
  }
};
