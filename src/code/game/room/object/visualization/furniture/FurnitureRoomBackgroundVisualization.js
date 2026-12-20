var FurnitureRoomBackgroundVisualization = class extends FurnitureRoomBrandingVisualization {
  static {
    __name(this, "FurnitureRoomBackgroundVisualization");
  }
  _directionalOffsetsBySize = new Map();
  _useScaleAsSize = false;
  set useScaleAsSize(useScaleAsSize) {
    if (this._useScaleAsSize !== useScaleAsSize) {
      this._useScaleAsSize = useScaleAsSize;
      this._visualizationScale = -1;
    }
  }
  dispose() {
    super.dispose();
    this._directionalOffsetsBySize.clear();
  }
  getAdClickUrl(roomObjectModel) {
    return null;
  }
  imageReady(bitmapData, t) {
    super.imageReady(bitmapData, t);
    if (bitmapData == null) return;
    this._directionalOffsetsBySize.clear();
    let r = 64;
    let a = bitmapData.width;
    let s = bitmapData.height;
    this.addDirectionalOffsets(r, s, a);
    r = 32;
    a /= 2;
    s /= 2;
    this.addDirectionalOffsets(r, s, a);
  }
  getSpriteXOffset(e, t, r) {
    let a = this._directionalOffsetsBySize.get(this._useScaleAsSize ? e : this.getSize(e)) ?? null;
    return a != null
      ? a.getOffsetX(t, 0) + this.getScaledOffset(this._brandingOffsetX, e)
      : super.getSpriteXOffset(e, t, r) + this.getScaledOffset(this._brandingOffsetX, e);
  }
  getSpriteYOffset(e, t, r) {
    let a = this._directionalOffsetsBySize.get(this._useScaleAsSize ? e : this.getSize(e)) ?? null;
    return a != null
      ? a.getOffsetY(t, 0) + this.getScaledOffset(this._brandingOffsetY, e)
      : super.getSpriteYOffset(e, t, r) + this.getScaledOffset(this._brandingOffsetY, e);
  }
  getSpriteZOffset(e, t, r) {
    return super.getSpriteZOffset(e, t, r) + this._brandingOffsetZ * -1;
  }
  getSpriteMouseCapture(e, t, r) {
    return false;
  }
  addDirectionalOffsets(e, t, r) {
    let directionalOffsetData = new DirectionalOffsetData();
    directionalOffsetData.setOffset(1, 0, -t);
    directionalOffsetData.setOffset(3, 0, 0);
    directionalOffsetData.setOffset(5, -r, 0);
    directionalOffsetData.setOffset(7, -r, -t);
    directionalOffsetData.setOffset(4, -r / 2, -t / 2);
    this._directionalOffsetsBySize.set(e, directionalOffsetData);
  }
  getScaledOffset(e, t) {
    return (e * t) / RoomGeometry.SCALE_ZOOMED_IN;
  }
};
