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
  update(e, t, r, a) {
    this.updateTypes();
    super.update(e, t, r, a);
  }
  getFrameNumber(e, t) {
    if (this._presentAnimationState === FurnitureGiftWrappedFireworksVisualization.PRESENT_DEFAULT_STATE) {
      if (t <= 1) return this._packetType;
      if (t === 2) return this._ribbonType;
    }
    return super.getFrameNumber(e, t);
  }
  getSpriteAssetName(e, t) {
    let r = this.getSize(e);
    let a = t !== this._shadowLayerIndex ? String.fromCharCode(97 + t) : "sd";
    return `${this.type}_${r}_${a}_${this.direction}_${this.getFrameNumber(e, t)}`;
  }
  setAnimation(e) {
    this._presentAnimationState = e;
    super.setAnimation(e);
  }
  updateTypes() {
    let e = this.object?.getModel()?.getString(RoomObjectVariableEnum.FURNITURE_EXTRAS) ?? "";
    let t = Number.parseInt(e, 10);
    if (Number.isNaN(t)) {
      this._packetType = 0;
      this._ribbonType = 0;
      return;
    }
    let r = 1e3;
    let a = Math.floor(t / r);
    let s = t % r;
    this._packetType = a > FurnitureGiftWrappedFireworksVisualization.MAX_PACKET_TYPE_VALUE ? 0 : a;
    this._ribbonType = s > FurnitureGiftWrappedFireworksVisualization.MAX_RIBBON_TYPE_VALUE ? 0 : s;
  }
};
