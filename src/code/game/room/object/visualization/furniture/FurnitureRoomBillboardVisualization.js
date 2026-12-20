var FurnitureRoomBillboardVisualization = class extends FurnitureRoomBrandingVisualization {
  static {
    __name(this, "FurnitureRoomBillboardVisualization");
  }
  getAdClickUrl(roomObjectModel) {
    return roomObjectModel.getString(RoomObjectVariableEnum.FURNITURE_BRANDING_URL);
  }
  getSpriteXOffset(e, t, r) {
    return super.getSpriteXOffset(e, t, r) + this._brandingOffsetX;
  }
  getSpriteYOffset(e, t, r) {
    return super.getSpriteYOffset(e, t, r) + this._brandingOffsetY;
  }
  getSpriteZOffset(e, t, r) {
    return super.getSpriteZOffset(e, t, r) + this._brandingOffsetZ * -1;
  }
};
