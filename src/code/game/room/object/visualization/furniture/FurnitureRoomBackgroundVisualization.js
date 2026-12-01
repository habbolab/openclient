var FurnitureRoomBackgroundVisualization = class extends FurnitureRoomBrandingVisualization {
  static {
    __name(this, "FurnitureRoomBackgroundVisualization");
  }
  _directionalOffsetsBySize = new Map();
  _useScaleAsSize = false;
  set useScaleAsSize(e) {
    if (this._useScaleAsSize !== e) {
      this._useScaleAsSize = e;
      this._visualizationScale = -1;
    }
  }
  dispose() {
    super.dispose();
    this._directionalOffsetsBySize.clear();
  }
  getAdClickUrl(e) {
    return null;
  }
  imageReady(e, t) {
    super.imageReady(e, t);
    if (e == null) return;
    this._directionalOffsetsBySize.clear();
    let r = 64;
    let a = e.width;
    let s = e.height;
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
    let a = new DirectionalOffsetData();
    a.setOffset(1, 0, -t);
    a.setOffset(3, 0, 0);
    a.setOffset(5, -r, 0);
    a.setOffset(7, -r, -t);
    a.setOffset(4, -r / 2, -t / 2);
    this._directionalOffsetsBySize.set(e, a);
  }
  getScaledOffset(e, t) {
    return (e * t) / RoomGeometry.SCALE_ZOOMED_IN;
  }
};
