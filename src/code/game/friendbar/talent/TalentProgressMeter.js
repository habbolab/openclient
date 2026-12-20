var TalentProgressMeter = class TalentProgressMeter {
  static {
    __name(this, "TalentProgressMeter");
  }
  static ACHIEVED_DIVIDER_ASSET = "talent_achieved_div";
  static UNACHIEVED_DIVIDER_ASSET = "talent_unachieved_div";
  static DIVIDER_NAME_PREFIX = "progress_divider_level_";
  static AVATAR_GLOW_MARGIN = 10;
  _disposed = false;
  _habboTalent;
  _controller;
  _talentTrack;
  _meterWindow = null;
  _divider = null;
  _progressNeedle = null;
  _achievedMid = null;
  _unachievedMid = null;
  get width() {
    return this._controller?.window?.width ?? 0;
  }
  get progressPerLevelWidth() {
    return Math.floor(MathUtil.lerp(this._talentTrack?.progressPerLevel ?? 0, 0, this.width));
  }
  constructor(habboTalent, controller) {
    this._habboTalent = habboTalent;
    this._controller = controller;
    this._talentTrack = controller.talentTrack;
    this.createMeter();
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._divider?.dispose();
      this._divider = null;
      this._achievedMid = null;
      this._unachievedMid = null;
      this._progressNeedle = null;
      this._meterWindow = null;
      this._talentTrack = null;
      this._controller = null;
      this._habboTalent = null;
      this._disposed = true;
    }
  }
  resize() {
    if (
      this._meterWindow == null ||
      this._talentTrack == null ||
      this._progressNeedle == null ||
      this._unachievedMid == null ||
      this._achievedMid == null
    )
      return;
    let achievedWidth = Math.floor(MathUtil.lerp(this._talentTrack.totalProgress, 0, this.width));
    this._meterWindow.width = this.width;
    this._unachievedMid.width = this.width;
    this._achievedMid.width = achievedWidth;
    this._progressNeedle.x = MathUtil.clamp(
      achievedWidth - Math.floor(this._progressNeedle.width / 2),
      0,
      this.width - this._progressNeedle.width,
    );
    let avatarGlow = this._meterWindow.findChildByName("avatar_glow");
    if (avatarGlow != null) {
      avatarGlow.x = this._progressNeedle.x - TalentProgressMeter.AVATAR_GLOW_MARGIN;
      avatarGlow.y = this._progressNeedle.y - TalentProgressMeter.AVATAR_GLOW_MARGIN;
      avatarGlow.width = this._progressNeedle.width + 2 * TalentProgressMeter.AVATAR_GLOW_MARGIN;
      avatarGlow.height = this._progressNeedle.height + 2 * TalentProgressMeter.AVATAR_GLOW_MARGIN;
    }
    let progressBalloon = this._meterWindow.findChildByName("progress_balloon");
    if (progressBalloon != null) {
      progressBalloon.x =
        this._progressNeedle.x + Math.floor(this._progressNeedle.width / 2) - Math.floor(progressBalloon.width / 2) + 5;
    }
    for (let i = 1; i < this._talentTrack.levels.length; i++) {
      let childByName = this._meterWindow.findChildByName(TalentProgressMeter.DIVIDER_NAME_PREFIX + i);
      if (childByName != null) {
        childByName.x = i * this.progressPerLevelWidth;
        childByName.assetUri =
          childByName.x < achievedWidth
            ? TalentProgressMeter.ACHIEVED_DIVIDER_ASSET
            : TalentProgressMeter.UNACHIEVED_DIVIDER_ASSET;
        childByName.visible = true;
      }
    }
    this._meterWindow.invalidate();
  }
  createMeter() {
    this._meterWindow = this._controller?.window?.findChildByName("progress_container");
    if (!(this._meterWindow == null || this._talentTrack == null)) {
      this._divider = this._meterWindow.removeChild(this._meterWindow.findChildByName("progress_level_divider"));
      this._achievedMid = this._meterWindow.findChildByName("achieved_mid");
      this._unachievedMid = this._meterWindow.findChildByName("unachieved_mid");
      for (let i = 1; i < this._talentTrack.levels.length; i++) {
        let dividerItem = this._divider?.clone();
        if (dividerItem != null) {
          dividerItem.name = TalentProgressMeter.DIVIDER_NAME_PREFIX + i;
          this._meterWindow.addChild(dividerItem);
        }
      }
      this._progressNeedle = this._meterWindow.findChildByName("progress_needle");
      if (this._progressNeedle?.widget != null) {
        this._progressNeedle.widget.figure = this._habboTalent?.sessionManager?.figure ?? "";
        this._meterWindow.setChildIndex(this._progressNeedle, this._meterWindow.numChildren - 1);
      }
    }
  }
};
