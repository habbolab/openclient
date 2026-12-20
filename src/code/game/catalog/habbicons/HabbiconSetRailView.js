var HabbiconSetRailView = class {
  constructor(window, selectCallback) {
    this._window = window;
    this._selectCallback = selectCallback;
    this._setRowTemplate = this.setRailList.removeListItem(this.setRailList.getListItemByName("set_row_template"));
  }
  static {
    __name(this, "HabbiconSetRailView");
  }
  _setRowTemplate;
  _rows = [];
  _selectedSet = null;
  _disposed = false;
  setSets(habbiconSetModels) {
    this.clearRows();
    for (let habbiconSetModel of habbiconSetModels) {
      let habbiconSetRailRowView = new HabbiconSetRailRowView(this._setRowTemplate, this._selectCallback);
      habbiconSetRailRowView.initialize(habbiconSetModel);
      habbiconSetRailRowView.setActive(habbiconSetRailRowView.set === this._selectedSet);
      this.setRailList.addListItem(habbiconSetRailRowView.window);
      this._rows.push(habbiconSetRailRowView);
    }
  }
  setActiveSet(selectedSet) {
    this._selectedSet = selectedSet;
    for (let habbiconSetRailRowView of this._rows)
      habbiconSetRailRowView.setActive(habbiconSetRailRowView.set === selectedSet);
  }
  refreshSet(habbiconSetModel, animate) {
    for (let habbiconSetRailRowView of this._rows)
      if (
        habbiconSetRailRowView.set === habbiconSetModel ||
        habbiconSetRailRowView.set.collectionId === habbiconSetModel.collectionId
      ) {
        habbiconSetRailRowView.refreshProgress(animate);
        return;
      }
  }
  update(deltaTime) {
    for (let habbiconSetRailRowView of this._rows) habbiconSetRailRowView.update(deltaTime);
  }
  dispose() {
    if (!this._disposed) {
      this.clearRows();
      this._setRowTemplate.dispose();
      this._setRowTemplate = null;
      this._window = null;
      this._selectedSet = null;
      this._selectCallback = null;
      this._rows = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  clearRows() {
    for (let habbiconSetRailRowView of this._rows) habbiconSetRailRowView.dispose();
    this._rows.length = 0;
  }
  get setRailList() {
    return this._window.findChildByName("set_rail_list");
  }
};
