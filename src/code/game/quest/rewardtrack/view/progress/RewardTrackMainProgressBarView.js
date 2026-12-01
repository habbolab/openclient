var RewardTrackMainProgressBarView = class extends RewardTrackProgressBarViewBase {
  static {
    __name(this, "RewardTrackMainProgressBarView");
  }
  _shape;
  constructor(e) {
    super(e);
    this._shape = e.findChildByName("shape");
  }
  refreshByX(e, t) {
    this.setRatio(Math.trunc(e) / this._container.width, t);
  }
  render() {
    super.render();
    if (this.mProgress.width >= this._container.width - 4) {
      this._shape.width = this._container.width;
    } else {
      if (this._shape.width !== this.mProgress.width + 4) {
        this._shape.width = this.mProgress.width + 4;
      }
    }
  }
};
