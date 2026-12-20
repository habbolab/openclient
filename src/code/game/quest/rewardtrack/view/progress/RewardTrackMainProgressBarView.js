var RewardTrackMainProgressBarView = class extends RewardTrackProgressBarViewBase {
  static {
    __name(this, "RewardTrackMainProgressBarView");
  }
  _shape;
  constructor(container) {
    super(container);
    this._shape = container.findChildByName("shape");
  }
  refreshByX(x, animate) {
    this.setRatio(Math.trunc(x) / this._container.width, animate);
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
