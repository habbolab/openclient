var FurnitureGiftWrappedVisualization = class extends FurnitureVisualization {
  static {
    __name(this, "FurnitureGiftWrappedVisualization");
  }
  _packetType = 0;
  _ribbonType = 0;
  update(roomGeometry, t, r, a) {
    this.updateTypes();
    super.update(roomGeometry, t, r, a);
  }
  getFrameNumber(e, t) {
    return t <= 1 ? this._packetType : this._ribbonType;
  }
  getSpriteAssetName(e, t) {
    let size = this.getSize(e);
    let a = t !== this._shadowLayerIndex ? String.fromCharCode(97 + t) : "sd";
    return `${this.type}_${size}_${a}_${this.direction}_${this.getFrameNumber(e, t)}`;
  }
  updateTypes() {
    let string = this.object?.getModel()?.getString(RoomObjectVariableEnum.FURNITURE_EXTRAS) ?? "";
    let t = Number.parseInt(string, 10);
    if (Number.isNaN(t)) {
      this._packetType = 0;
      this._ribbonType = 0;
      return;
    }
    let r = 1e3;
    this._packetType = Math.floor(t / r);
    this._ribbonType = t % r;
  }
};
