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
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t) {
    this._maxRewards = e;
    this._container = this._presetManager.createLayout("vertical_list_view");
    this._container.spacing = this._presetWiredStyle.genericVerticalSpacing;
    let r = this._presetManager.createText("Badge?", new TextParam(TextParam.MODE_STRETCH, false));
    let a = this._presetManager.createText("Product/Badge code", new TextParam(TextParam.MODE_OVERFLOW, false));
    this._probabilityHeader = this._presetManager.createText(
      "Probability",
      new TextParam(TextParam.MODE_STRETCH, false),
    );
    this._headerRow = this._presetManager.createSimpleListView(false, [r, a, this._probabilityHeader], false);
    this._rowsList = this._presetManager.createLayout("vertical_list_view");
    this._rowsList.spacing = this._presetWiredStyle.genericVerticalSpacing;
    this._rows = [];
    for (let s = 0; s < this._maxRewards; s += 1) {
      let o = this._presetManager.createRewardRow();
      this._rows.push(o);
    }
    this._container.addListItem(this._headerRow.window);
    this._container.addListItem(this._rowsList);
    this.setDisplayedRewards(t);
    this._displayedRewards = t;
  }
  setDisplayedRewards(e) {
    let t = Math.max(0, Math.min(this._maxRewards, e));
    if (t !== this._displayedRewards) {
      if (t > this._displayedRewards)
        for (let r = this._displayedRewards; r < t; r += 1) {
          let a = this._rows[r];
          this._rowsList.addListItem(a.window);
          if (this._expectedWidth > 0) {
            a.resizeToWidth(this._expectedWidth);
          }
        }
      else for (let r = this._displayedRewards - 1; r >= t; r -= 1) this._rowsList.removeListItem(this._rows[r].window);
      this._displayedRewards = t;
    }
  }
  get displayedRewards() {
    return this._displayedRewards;
  }
  getRow(e) {
    return this._rows[e];
  }
  setProbabilityEnabled(e) {
    if (this._probabilityEnabled !== e) {
      this._probabilityEnabled = e;
      this._probabilityHeader.disabled = !e;
      for (let t of this._rows) t.setProbabilityVisible(e);
    }
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._expectedWidth = e;
    this._container.width = e;
    this._headerRow.resizeToWidth(e);
    this._rowsList.width = e;
    for (let t = 0; t < this._displayedRewards; t += 1) this._rows[t].resizeToWidth(e);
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
