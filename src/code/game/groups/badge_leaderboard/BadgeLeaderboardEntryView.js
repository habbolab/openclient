var BadgeLeaderboardEntryView = class {
  constructor(window, disposeWindow = true, rankTextName = "rank_number") {
    this._window = window;
    this._disposeWindow = disposeWindow;
    this._rankTextName = rankTextName;
  }
  static {
    __name(this, "BadgeLeaderboardEntryView");
  }
  _disposed = false;
  dispose() {
    if (!this._disposed) {
      if (this._disposeWindow) {
        this._window?.dispose();
      }
      this._window = null;
      this._rankTextName = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get window() {
    return this._window;
  }
  get evenBackground() {
    return this._window?.findChildByName("entry_bg_even");
  }
  get unevenBackground() {
    return this._window?.findChildByName("entry_bg_uneven");
  }
  get rankText() {
    return this._window?.findChildByName(this._rankTextName ?? "");
  }
  get rankBorder() {
    return this._window?.findChildByName("rank_border");
  }
  get profileRegion() {
    return this._window?.findChildByName("region_profile");
  }
  get profileCanvas() {
    return this._window?.findChildByName("canvas");
  }
  get usernameText() {
    return this._window?.findChildByName("username_txt");
  }
  get scoreText() {
    return this._window?.findChildByName("score_txt");
  }
  get rankTypeImage() {
    return this._window?.findChildByName("rank_type_img");
  }
};
