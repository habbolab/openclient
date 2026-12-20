var RewardListPreset = class extends WiredUIPreset {
  static {
    __name(this, "RewardListPreset");
  }
  _container;
  _rowsList;
  _headerRow;
  _probabilityHeader;
  _rows;
  _displayedRewards = 0;
  _maxRewards = 0;
  _probabilityEnabled = true;
  _expectedWidth = 0;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(maxRewards, displayedRewards) {
    this._maxRewards = maxRewards;
    this._container = this._presetManager.createLayout("vertical_list_view");
    this._container.spacing = this._presetWiredStyle.genericVerticalSpacing;
    let text = this._presetManager.createText("Badge?", new TextParam(TextParam.MODE_STRETCH, false));
    let codeHeader = this._presetManager.createText(
      "Product/Badge code",
      new TextParam(TextParam.MODE_OVERFLOW, false),
    );
    this._probabilityHeader = this._presetManager.createText(
      "Probability",
      new TextParam(TextParam.MODE_STRETCH, false),
    );
    this._headerRow = this._presetManager.createSimpleListView(
      false,
      [text, codeHeader, this._probabilityHeader],
      false,
    );
    this._rowsList = this._presetManager.createLayout("vertical_list_view");
    this._rowsList.spacing = this._presetWiredStyle.genericVerticalSpacing;
    this._rows = [];
    for (let i = 0; i < this._maxRewards; i += 1) {
      let rewardRow = this._presetManager.createRewardRow();
      this._rows.push(rewardRow);
    }
    this._container.addListItem(this._headerRow.window);
    this._container.addListItem(this._rowsList);
    this.setDisplayedRewards(displayedRewards);
    this._displayedRewards = displayedRewards;
  }
  setDisplayedRewards(displayedRewards) {
    let clampedRewards = Math.max(0, Math.min(this._maxRewards, displayedRewards));
    if (clampedRewards !== this._displayedRewards) {
      if (clampedRewards > this._displayedRewards)
        for (let i = this._displayedRewards; i < clampedRewards; i += 1) {
          let rewardRow = this._rows[i];
          this._rowsList.addListItem(rewardRow.window);
          if (this._expectedWidth > 0) {
            rewardRow.resizeToWidth(this._expectedWidth);
          }
        }
      else
        for (let i = this._displayedRewards - 1; i >= clampedRewards; i -= 1)
          this._rowsList.removeListItem(this._rows[i].window);
      this._displayedRewards = clampedRewards;
    }
  }
  get displayedRewards() {
    return this._displayedRewards;
  }
  getRow(index) {
    return this._rows[index];
  }
  setProbabilityEnabled(probabilityEnabled) {
    if (this._probabilityEnabled !== probabilityEnabled) {
      this._probabilityEnabled = probabilityEnabled;
      this._probabilityHeader.disabled = !probabilityEnabled;
      for (let rewardRow of this._rows) rewardRow.setProbabilityVisible(probabilityEnabled);
    }
  }
  resizeToWidth(expectedWidth) {
    super.resizeToWidth(expectedWidth);
    this._expectedWidth = expectedWidth;
    this._container.width = expectedWidth;
    this._headerRow.resizeToWidth(expectedWidth);
    this._rowsList.width = expectedWidth;
    for (let i = 0; i < this._displayedRewards; i += 1) this._rows[i].resizeToWidth(expectedWidth);
  }
  get window() {
    return this._container;
  }
  get childPresets() {
    return [this._headerRow, ...this._rows];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
      this._headerRow = null;
      this._rowsList = null;
      this._probabilityHeader = null;
      this._rows = null;
    }
  }
};
