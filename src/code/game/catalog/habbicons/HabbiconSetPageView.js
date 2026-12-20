var HabbiconSetPageView = class HabbiconSetPageView {
  constructor(controller, window, tileTemplate, emptyTileTemplate, tileClickCallback) {
    this._controller = controller;
    this._window = window;
    this._tileTemplate = tileTemplate;
    this._emptyTileTemplate = emptyTileTemplate;
    this._tileClickCallback = tileClickCallback;
    this._progressView = new HabbiconProgressBarView(this.setProgressBar);
    this._rewardPanelView = new HabbiconRewardPanelView(this._controller, this._window, this._tileClickCallback);
  }
  static {
    __name(this, "HabbiconSetPageView");
  }
  static VISIBLE_SLOT_COUNT = 20;
  _set = null;
  _progressView;
  _rewardPanelView;
  _tiles = [];
  _emptySlots = [];
  _disposed = false;
  refresh(habbiconSetModel, t) {
    this._set = habbiconSetModel;
    this.recycleTiles();
    if (this._set == null) {
      this._window.visible = false;
      this.setTitle.text = "";
      this.setDescription.text = "";
      this._progressView.setRatio(0, false);
      this.setProgressText.text = "";
      this._rewardPanelView.refresh(null, false);
      return;
    }
    this._window.visible = true;
    this.setTitle.text = this._set.title;
    this.setDescription.text = this._set.description;
    this._progressView.setRatio(this._set.progressRatio, t);
    this.setProgressText.text = this._controller.localizationManager.getLocalizationWithParams(
      "habbicon_book.set_progress.count",
      "",
      "collected",
      String(this._set.completed),
      "total",
      String(this._set.total),
    );
    for (let r of this._set.habbicons) {
      let a = HabbiconTileView.claim(this._tileTemplate);
      a.initialize(this._controller, r, this._tileClickCallback);
      this.setGrid.addGridItem(a.window);
      this._tiles.push(a);
    }
    this.addEmptySlots(this._tiles.length);
    this._rewardPanelView.refresh(this._set, t);
  }
  refreshEntry(habbiconEntryModel) {
    if (habbiconEntryModel != null) {
      for (let t of this._tiles)
        if (t.item != null && t.item.habbiconId === habbiconEntryModel.habbiconId) {
          t.refresh(habbiconEntryModel);
          return;
        }
    }
  }
  refreshProgress(habbiconSetModel, t) {
    this._set = habbiconSetModel;
    if (this._set == null) {
      this._progressView.setRatio(0, false);
      this.setProgressText.text = "";
      return;
    }
    this._progressView.setRatio(this._set.progressRatio, t);
    this.setProgressText.text = this._controller.localizationManager.getLocalizationWithParams(
      "habbicon_book.set_progress.count",
      "",
      "collected",
      String(this._set.completed),
      "total",
      String(this._set.total),
    );
  }
  refreshReward(habbiconSetModel, t) {
    this._rewardPanelView.refresh(habbiconSetModel, t);
  }
  update(e) {
    this._progressView.update(e);
    this._rewardPanelView.update(e);
  }
  dispose() {
    if (!this._disposed) {
      this.recycleTiles();
      if (this._progressView != null) {
        this._progressView.dispose();
        this._progressView = null;
      }
      if (this._rewardPanelView != null) {
        this._rewardPanelView.dispose();
        this._rewardPanelView = null;
      }
      this._controller = null;
      this._window = null;
      this._tileTemplate = null;
      this._emptyTileTemplate = null;
      this._tileClickCallback = null;
      this._set = null;
      this._tiles = null;
      this._emptySlots = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  recycleTiles() {
    this.setGrid.removeGridItems();
    for (let e of this._tiles) HabbiconTileView.release(e);
    this._tiles.length = 0;
    for (let e of this._emptySlots) e.dispose();
    this._emptySlots.length = 0;
  }
  addEmptySlots(e) {
    let t = Math.max(0, HabbiconSetPageView.VISIBLE_SLOT_COUNT - e);
    for (let i = 0; i < t; i++) {
      let a = this._emptyTileTemplate.clone();
      a.visible = true;
      this.setGrid.addGridItem(a);
      this._emptySlots.push(a);
    }
  }
  get setTitle() {
    return this._window.findChildByName("set_title");
  }
  get setDescription() {
    return this._window.findChildByName("set_description");
  }
  get setProgressBar() {
    return this._window.findChildByName("set_progress_bar");
  }
  get setProgressText() {
    return this._window.findChildByName("set_progress_text");
  }
  get setGrid() {
    return this._window.findChildByName("set_grid");
  }
};
