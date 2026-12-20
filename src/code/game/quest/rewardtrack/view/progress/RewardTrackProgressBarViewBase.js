var RewardTrackProgressBarViewBase = class RewardTrackProgressBarViewBase {
  constructor(container, hasCompletionColor = false) {
    this._hasCompletionColor = hasCompletionColor;
    this._container = container;
    this.mProgress = container.findChildByName("progress");
    this._maxWidth = container.width;
    this._animatedRatio = new AnimatedScalar(
      RewardTrackProgressBarViewBase.ACCELERATION_PER_MS,
      RewardTrackProgressBarViewBase.MAX_SPEED_PER_MS,
      RewardTrackProgressBarViewBase.VALUE_EPSILON,
    );
    if (this._hasCompletionColor) {
      this._loadingBar = this.mProgress.findChildByName("loading_bar");
      this._completionColor = new AnimatedColor(RewardTrackProgressBarViewBase.FILL_COLOR_TRANSITION_MS);
      this._completionColor.snapTo(RewardTrackProgressBarViewBase.INCOMPLETE_COLOR, this._timeMs);
    }
  }
  static {
    __name(this, "RewardTrackProgressBarViewBase");
  }
  static ACCELERATION_PER_MS = 1e-5;
  static MAX_SPEED_PER_MS = 0.003;
  static VALUE_EPSILON = 1e-4;
  static FILL_COLOR_TRANSITION_MS = 300;
  static INCOMPLETE_COLOR = 15443468;
  static COMPLETE_COLOR = 7450404;
  _container;
  mProgress;
  _animatedRatio;
  _timeMs = 0;
  _loadingBar = null;
  _completionColor = null;
  _maxWidth;
  _disposed = false;
  setRatio(ratio, animate) {
    let clampedRatio = this.clampRatio(ratio);
    if (animate) {
      this._animatedRatio.setTarget(clampedRatio, this._timeMs);
    } else {
      this._animatedRatio.snapTo(clampedRatio, this._timeMs);
    }
    this.syncCompletionColor(animate);
    this.render();
  }
  update(deltaMs) {
    this._timeMs += deltaMs;
    let needsRender = this._animatedRatio.update(this._timeMs);
    if (this._hasCompletionColor) {
      this.syncCompletionColor(true);
      needsRender = this._completionColor.update(this._timeMs) || needsRender;
    }
    if (needsRender) {
      this.render();
    }
  }
  get isUpdating() {
    return (
      this._animatedRatio.needsUpdate(this._timeMs, this._maxWidth) ||
      (this._hasCompletionColor && this._completionColor.needsUpdate(this._timeMs))
    );
  }
  render() {
    this.mProgress.width = Math.max(
      0,
      Math.min(this._maxWidth, Math.round(this._maxWidth * this._animatedRatio.value)),
    );
    if (this._hasCompletionColor) {
      this._loadingBar.color = this._completionColor.value;
    }
  }
  clampRatio(ratio) {
    return Math.max(0, Math.min(1, ratio));
  }
  syncCompletionColor(animate) {
    if (!this._hasCompletionColor) return;
    let color =
      this._animatedRatio.value >= 1
        ? RewardTrackProgressBarViewBase.COMPLETE_COLOR
        : RewardTrackProgressBarViewBase.INCOMPLETE_COLOR;
    if (animate) {
      this._completionColor.setTarget(color, this._timeMs);
    } else {
      this._completionColor.snapTo(color, this._timeMs);
    }
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this._container = null;
      this.mProgress = null;
      this._animatedRatio = null;
      this._loadingBar = null;
      this._completionColor = null;
    }
  }
  get disposed() {
    return this._disposed;
  }
};
