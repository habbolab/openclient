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
  imageReady(bitmapData, url) {
    super.imageReady(bitmapData, url);
    if (bitmapData == null) return;
    this._directionalOffsetsBySize.clear();
    let size = 64;
    let width = bitmapData.width;
    let height = bitmapData.height;
    this.addDirectionalOffsets(size, height, width);
    size = 32;
    width /= 2;
    height /= 2;
    this.addDirectionalOffsets(size, height, width);
  }
  getSpriteXOffset(scale, direction, layerId) {
    let offsets = this._directionalOffsetsBySize.get(this._useScaleAsSize ? scale : this.getSize(scale)) ?? null;
    return offsets != null
      ? offsets.getOffsetX(direction, 0) + this.getScaledOffset(this._brandingOffsetX, scale)
      : super.getSpriteXOffset(scale, direction, layerId) + this.getScaledOffset(this._brandingOffsetX, scale);
  }
  getSpriteYOffset(scale, direction, layerId) {
    let offsets = this._directionalOffsetsBySize.get(this._useScaleAsSize ? scale : this.getSize(scale)) ?? null;
    return offsets != null
      ? offsets.getOffsetY(direction, 0) + this.getScaledOffset(this._brandingOffsetY, scale)
      : super.getSpriteYOffset(scale, direction, layerId) + this.getScaledOffset(this._brandingOffsetY, scale);
  }
  getSpriteZOffset(scale, direction, layerId) {
    return super.getSpriteZOffset(scale, direction, layerId) + this._brandingOffsetZ * -1;
  }
  getSpriteMouseCapture(scale, direction, layerId) {
    return false;
  }
  addDirectionalOffsets(size, height, width) {
    let directionalOffsetData = new DirectionalOffsetData();
    directionalOffsetData.setOffset(1, 0, -height);
    directionalOffsetData.setOffset(3, 0, 0);
    directionalOffsetData.setOffset(5, -width, 0);
    directionalOffsetData.setOffset(7, -width, -height);
    directionalOffsetData.setOffset(4, -width / 2, -height / 2);
    this._directionalOffsetsBySize.set(size, directionalOffsetData);
  }
  getScaledOffset(offset, scale) {
    return (offset * scale) / RoomGeometry.SCALE_ZOOMED_IN;
  }
};
