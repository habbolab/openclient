var HabboAirLaunchStage = class extends Stage {
  static {
    __name(this, "HabboAirLaunchStage");
  }
  _stageWidth;
  _stageHeight;
  constructor(e, t) {
    super();
    this._stageWidth = Math.max(1, Math.floor(e));
    this._stageHeight = Math.max(1, Math.floor(t));
  }
  get displayState() {
    return document.fullscreenElement === document.documentElement ? "fullScreenInteractive" : "normal";
  }
  set displayState(e) {
    if (e === this.displayState) return;
    (e === "fullScreenInteractive"
      ? document.documentElement.requestFullscreen?.()
      : e === "normal" && document.fullscreenElement === document.documentElement
        ? document.exitFullscreen?.()
        : null
    )?.catch((r) => {});
  }
  resize(e, t) {
    this._stageWidth = Math.max(1, Math.floor(e));
    this._stageHeight = Math.max(1, Math.floor(t));
  }
  get stageWidth() {
    return this._stageWidth;
  }
  get stageHeight() {
    return this._stageHeight;
  }
};
