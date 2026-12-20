var HabboAirLaunchStage = class extends Stage {
  static {
    __name(this, "HabboAirLaunchStage");
  }
  _stageWidth;
  _stageHeight;
  constructor(width, height) {
    super();
    this._stageWidth = Math.max(1, Math.floor(width));
    this._stageHeight = Math.max(1, Math.floor(height));
  }
  get displayState() {
    return document.fullscreenElement === document.documentElement ? "fullScreenInteractive" : "normal";
  }
  set displayState(state) {
    if (state === this.displayState) return;
    (state === "fullScreenInteractive"
      ? document.documentElement.requestFullscreen?.()
      : state === "normal" && document.fullscreenElement === document.documentElement
        ? document.exitFullscreen?.()
        : null
    )?.catch((error) => {});
  }
  resize(width, height) {
    this._stageWidth = Math.max(1, Math.floor(width));
    this._stageHeight = Math.max(1, Math.floor(height));
  }
  get stageWidth() {
    return this._stageWidth;
  }
  get stageHeight() {
    return this._stageHeight;
  }
};
