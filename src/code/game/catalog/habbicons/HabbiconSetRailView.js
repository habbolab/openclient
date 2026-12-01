var HabbiconSetRailView = class {
  constructor(e, t) {
    this._window = e;
    this._selectCallback = t;
    this._setRowTemplate = this.setRailList.removeListItem(this.setRailList.getListItemByName("set_row_template"));
  }
  static {
    __name(this, "HabbiconSetRailView");
  }
  _setRowTemplate;
  _rows = [];
  _selectedSet = null;
  _disposed = false;
  setSets(e) {
    this.clearRows();
    for (let t of e) {
      let r = new HabbiconSetRailRowView(this._setRowTemplate, this._selectCallback);
      r.initialize(t);
      r.setActive(r.set === this._selectedSet);
      this.setRailList.addListItem(r.window);
      this._rows.push(r);
    }
  }
  setActiveSet(e) {
    this._selectedSet = e;
    for (let t of this._rows) t.setActive(t.set === e);
  }
  refreshSet(e, t) {
    for (let r of this._rows)
      if (r.set === e || r.set.collectionId === e.collectionId) {
        r.refreshProgress(t);
        return;
      }
  }
  update(e) {
    for (let t of this._rows) t.update(e);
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
    for (let e of this._rows) e.dispose();
    this._rows.length = 0;
  }
  get setRailList() {
    return this._window.findChildByName("set_rail_list");
  }
};
