var HabbiconAlbumHeaderView = class {
  constructor(e, t) {
    this._controller = e;
    this._window = t;
    this._progressView = new HabbiconProgressBarView(this.albumProgressBar);
  }
  static {
    __name(this, "HabbiconAlbumHeaderView");
  }
  _progressView;
  _disposed = false;
  refresh(e, t) {
    this._progressView.setRatio(e.progressRatio, t);
    this.albumProgressText.text = this._controller.localizationManager.getLocalizationWithParams(
      "habbicon_book.album_progress.count",
      "",
      "collected",
      String(e.collected),
      "total",
      String(e.total),
    );
    this.ownedHabbiconsValue.text = String(e.ownedHabbicons);
    this.setsCompletedValue.text = String(e.completedSets);
  }
  update(e) {
    this._progressView.update(e);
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
