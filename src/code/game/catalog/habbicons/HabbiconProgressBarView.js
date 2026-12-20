var HabbiconProgressBarView = class HabbiconProgressBarView {
  constructor(container) {
    this._container = container;
    this.mProgress = this._container.findChildByName("progress");
    this._fill = this.mProgress.findChildByName("fill");
    this._highlight = this.mProgress.findChildByName("highlight");
    this._maxWidth = Math.trunc(this._container.width);
    this._animatedRatio = new AnimatedScalar(
      HabbiconProgressBarView.ACCELERATION_PER_MS,
      HabbiconProgressBarView.MAX_SPEED_PER_MS,
      HabbiconProgressBarView.VALUE_EPSILON,
    );
    this._fillColor = new AnimatedColor(HabbiconProgressBarView.FILL_COLOR_TRANSITION_MS);
    this._fillColor.snapTo(HabbiconProgressBarView.INCOMPLETE_COLOR, this._timeMs);
    this.render();
  }
  static {
    __name(this, "HabbiconProgressBarView");
  }
  static ACCELERATION_PER_MS = 1e-5;
  static MAX_SPEED_PER_MS = 0.003;
  static VALUE_EPSILON = 1e-4;
  static FILL_COLOR_TRANSITION_MS = 250;
  static INCOMPLETE_COLOR = 5548264;
  static COMPLETE_COLOR = 7915868;
  static CAP_OVERSHOOT = 4;
  mProgress;
  _fill;
  _highlight;
  _animatedRatio;
  _fillColor;
  _timeMs = 0;
  _maxWidth;
  _disposed = false;
  setRatio(e, t) {
    let r = Math.max(0, Math.min(1, e));
    if (t) {
      this._animatedRatio.setTarget(r, this._timeMs);
    } else {
      this._animatedRatio.snapTo(r, this._timeMs);
    }
    this.syncCompletionColor(t);
    this.render();
  }
  update(e) {
    this._timeMs += e;
    let t = this._animatedRatio.update(this._timeMs);
    this.syncCompletionColor(true);
    t = this._fillColor.update(this._timeMs) || t;
    if (t) {
      this.render();
    }
  }
  render() {
    let e = Math.max(0, Math.min(this._maxWidth, Math.round(this._maxWidth * this._animatedRatio.value)));
    let t =
      e >= this._maxWidth - HabbiconProgressBarView.CAP_OVERSHOOT
        ? this._maxWidth
        : e + HabbiconProgressBarView.CAP_OVERSHOOT;
    this.mProgress.width = e;
    this.mProgress.visible = e > 0;
    this._fill.width = Math.max(0, t);
    this._fill.color = this._fillColor.value;
    this._highlight.width = Math.max(0, t - 2);
    this._container.invalidate();
  }
  syncCompletionColor(e) {
    let t =
      this._animatedRatio.value >= 1
        ? HabbiconProgressBarView.COMPLETE_COLOR
        : HabbiconProgressBarView.INCOMPLETE_COLOR;
    if (e) {
      this._fillColor.setTarget(t, this._timeMs);
    } else {
      this._fillColor.snapTo(t, this._timeMs);
    }
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._container = null;
      this.mProgress = null;
      this._fill = null;
      this._highlight = null;
      this._animatedRatio = null;
      this._fillColor = null;
    }
  }
  get disposed() {
    return this._disposed;
  }
};
