var FurnitureGiftWrappedFireworksVisualization = class FurnitureGiftWrappedFireworksVisualization extends FurnitureFireworksVisualization {
  static {
    __name(this, "FurnitureGiftWrappedFireworksVisualization");
  }
  static PRESENT_DEFAULT_STATE = 0;
  static MAX_PACKET_TYPE_VALUE = 9;
  static MAX_RIBBON_TYPE_VALUE = 11;
  _packetType = 0;
  _ribbonType = 0;
  _presentAnimationState = 0;
  update(roomGeometry, time, needsUpdate, skipUpdate) {
    this.updateTypes();
    super.update(roomGeometry, time, needsUpdate, skipUpdate);
  }
  getFrameNumber(scale, layerId) {
    if (this._presentAnimationState === FurnitureGiftWrappedFireworksVisualization.PRESENT_DEFAULT_STATE) {
      if (layerId <= 1) return this._packetType;
      if (layerId === 2) return this._ribbonType;
    }
    return super.getFrameNumber(scale, layerId);
  }
  getSpriteAssetName(scale, layerId) {
    let size = this.getSize(scale);
    let layerName = layerId !== this._shadowLayerIndex ? String.fromCharCode(97 + layerId) : "sd";
    return `${this.type}_${size}_${layerName}_${this.direction}_${this.getFrameNumber(scale, layerId)}`;
  }
  setAnimation(presentAnimationState) {
    this._presentAnimationState = presentAnimationState;
    super.setAnimation(presentAnimationState);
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
    let packetType = Math.floor(value / divisor);
    let ribbonType = value % divisor;
    this._packetType = packetType > FurnitureGiftWrappedFireworksVisualization.MAX_PACKET_TYPE_VALUE ? 0 : packetType;
    this._ribbonType = ribbonType > FurnitureGiftWrappedFireworksVisualization.MAX_RIBBON_TYPE_VALUE ? 0 : ribbonType;
  }
};
