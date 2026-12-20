var FurnitureGiftWrappedVisualization = class extends FurnitureVisualization {
  static {
    __name(this, "FurnitureGiftWrappedVisualization");
  }
  _packetType = 0;
  _ribbonType = 0;
  update(roomGeometry, time, needsUpdate, skipUpdate) {
    this.updateTypes();
    super.update(roomGeometry, time, needsUpdate, skipUpdate);
  }
  getFrameNumber(scale, layerId) {
    return layerId <= 1 ? this._packetType : this._ribbonType;
  }
  getSpriteAssetName(scale, layerId) {
    let size = this.getSize(scale);
    let layerName = layerId !== this._shadowLayerIndex ? String.fromCharCode(97 + layerId) : "sd";
    return `${this.type}_${size}_${layerName}_${this.direction}_${this.getFrameNumber(scale, layerId)}`;
  }
  updateTypes() {
    let string = this.object?.getModel()?.getString(RoomObjectVariableEnum.FURNITURE_EXTRAS) ?? "";
    let value = Number.parseInt(string, 10);
    if (Number.isNaN(value)) {
      this._packetType = 0;
      this._ribbonType = 0;
      return;
    }
    let divisor = 1e3;
    this._packetType = Math.floor(value / divisor);
    this._ribbonType = value % divisor;
  }
};
