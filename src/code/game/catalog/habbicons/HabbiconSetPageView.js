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
  refresh(habbiconSetModel, animate) {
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
    this._progressView.setRatio(this._set.progressRatio, animate);
    this.setProgressText.text = this._controller.localizationManager.getLocalizationWithParams(
      "habbicon_book.set_progress.count",
      "",
      "collected",
      String(this._set.completed),
      "total",
      String(this._set.total),
    );
    for (let habbiconEntryModel of this._set.habbicons) {
      let habbiconTileView = HabbiconTileView.claim(this._tileTemplate);
      habbiconTileView.initialize(this._controller, habbiconEntryModel, this._tileClickCallback);
      this.setGrid.addGridItem(habbiconTileView.window);
      this._tiles.push(habbiconTileView);
    }
    this.addEmptySlots(this._tiles.length);
    this._rewardPanelView.refresh(this._set, animate);
  }
  refreshEntry(habbiconEntryModel) {
    if (habbiconEntryModel != null) {
      for (let habbiconTileView of this._tiles)
        if (habbiconTileView.item != null && habbiconTileView.item.habbiconId === habbiconEntryModel.habbiconId) {
          habbiconTileView.refresh(habbiconEntryModel);
          return;
        }
    }
  }
  refreshProgress(habbiconSetModel, animate) {
    this._set = habbiconSetModel;
    if (this._set == null) {
      this._progressView.setRatio(0, false);
      this.setProgressText.text = "";
      return;
    }
    this._progressView.setRatio(this._set.progressRatio, animate);
    this.setProgressText.text = this._controller.localizationManager.getLocalizationWithParams(
      "habbicon_book.set_progress.count",
      "",
      "collected",
      String(this._set.completed),
      "total",
      String(this._set.total),
    );
  }
  refreshReward(habbiconSetModel, animate) {
    this._rewardPanelView.refresh(habbiconSetModel, animate);
  }
  update(deltaTime) {
    this._progressView.update(deltaTime);
    this._rewardPanelView.update(deltaTime);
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
    for (let tile of this._tiles) HabbiconTileView.release(tile);
    this._tiles.length = 0;
    for (let emptySlot of this._emptySlots) emptySlot.dispose();
    this._emptySlots.length = 0;
  }
  addEmptySlots(usedSlotCount) {
    let emptySlotCount = Math.max(0, HabbiconSetPageView.VISIBLE_SLOT_COUNT - usedSlotCount);
    for (let i = 0; i < emptySlotCount; i++) {
      let emptySlot = this._emptyTileTemplate.clone();
      emptySlot.visible = true;
      this.setGrid.addGridItem(emptySlot);
      this._emptySlots.push(emptySlot);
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
