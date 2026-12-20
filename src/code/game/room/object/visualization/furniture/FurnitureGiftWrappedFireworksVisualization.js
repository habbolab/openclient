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
  update(roomGeometry, t, r, a) {
    this.updateTypes();
    super.update(roomGeometry, t, r, a);
  }
  getFrameNumber(e, t) {
    if (this._presentAnimationState === FurnitureGiftWrappedFireworksVisualization.PRESENT_DEFAULT_STATE) {
      if (t <= 1) return this._packetType;
      if (t === 2) return this._ribbonType;
    }
    return super.getFrameNumber(e, t);
  }
  getSpriteAssetName(e, t) {
    let size = this.getSize(e);
    let a = t !== this._shadowLayerIndex ? String.fromCharCode(97 + t) : "sd";
    return `${this.type}_${size}_${a}_${this.direction}_${this.getFrameNumber(e, t)}`;
  }
  setAnimation(presentAnimationState) {
    this._presentAnimationState = presentAnimationState;
    super.setAnimation(presentAnimationState);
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
    let a = Math.floor(t / r);
    let s = t % r;
    this._packetType = a > FurnitureGiftWrappedFireworksVisualization.MAX_PACKET_TYPE_VALUE ? 0 : a;
    this._ribbonType = s > FurnitureGiftWrappedFireworksVisualization.MAX_RIBBON_TYPE_VALUE ? 0 : s;
  }
};
