var HabbiconAlbumHeaderView = class {
  constructor(controller, window) {
    this._controller = controller;
    this._window = window;
    this._progressView = new HabbiconProgressBarView(this.albumProgressBar);
  }
  static {
    __name(this, "HabbiconAlbumHeaderView");
  }
  _progressView;
  _disposed = false;
  refresh(habbiconAlbumStats, animate) {
    this._progressView.setRatio(habbiconAlbumStats.progressRatio, animate);
    this.albumProgressText.text = this._controller.localizationManager.getLocalizationWithParams(
      "habbicon_book.album_progress.count",
      "",
      "collected",
      String(habbiconAlbumStats.collected),
      "total",
      String(habbiconAlbumStats.total),
    );
    this.ownedHabbiconsValue.text = String(habbiconAlbumStats.ownedHabbicons);
    this.setsCompletedValue.text = String(habbiconAlbumStats.completedSets);
  }
  update(deltaMs) {
    this._progressView.update(deltaMs);
  }
  dispose() {
    if (!this._disposed) {
      if (this._progressView != null) {
        this._progressView.dispose();
        this._progressView = null;
      }
      this._controller = null;
      this._window = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get albumProgressBar() {
    return this._window.findChildByName("album_progress_bar");
  }
  get albumProgressText() {
    return this._window.findChildByName("album_progress_text");
  }
  get ownedHabbiconsValue() {
    return this._window.findChildByName("owned_habbicons_value");
  }
  get setsCompletedValue() {
    return this._window.findChildByName("sets_completed_value");
  }
};
