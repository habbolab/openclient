var TableRowView = class TableRowView {
  constructor(e, t) {
    this._tableView = e;
    this._model = t;
    this._container = this._tableView.rowTemplate.clone();
    this.updateWidth();
    for (let r of this._tableView.columns) {
      let a = this.object.getTableCell(r.id);
      let s = new TableCellView(this._tableView, this, r.id, a);
      this._cellViews.push(s);
      this._container.addListItem(s.container);
    }
    this.updateColor();
    this._container.addEventListener(WindowMouseEvent.DOWN, this.onDown);
    this._container.addEventListener(WindowMouseEvent.OVER, this.onHoverOver);
    this._container.addEventListener(WindowMouseEvent.MOVE, this.onHoverOver);
    this._container.addEventListener(WindowMouseEvent.OUT, this.onHoverOut);
    this._container.addEventListener(WindowMouseEvent.CLICK_AWAY, this.onClickAway);
  }
  static {
    __name(this, "TableRowView");
  }
  static COLOR_SELECTED_FOCUSED = 12116732;
  static COLOR_SELECTED = 13750737;
  static COLOR_EVEN_ROW = 15395562;
  static COLOR_ODD_ROW = 16382457;
  _disposed = false;
  _container;
  _cellViews = [];
  indexUpdated() {
    this.updateColor();
  }
  objectUpdated(e, t) {
    let r = 0;
    for (let a of this._tableView.columns) {
      if (t.isPropertyUpdated(a.id, e)) {
        let s = t.getTableCell(a.id);
        this._cellViews[r]?.update(s);
      }
      r += 1;
    }
  }
  reuse(e) {
    this._model = e;
    let t = 0;
    for (let r of this._tableView.columns) {
      let a = this.object.getTableCell(r.id);
      this._cellViews[t]?.reuse(a);
      t += 1;
    }
    this.updateColor();
  }
  updateWidth() {
    if (!(this._tableView == null || this.container.width === this._tableView.rowWidth)) {
      this.container.width = this._tableView.rowWidth;
      for (let e of this._cellViews) e.updateWidth();
    }
  }
  selectedUpdated() {
    this.updateColor();
  }
  hovereddUpdated() {}
  get object() {
    return this._model?.object ?? null;
  }
  get container() {
    return this._container;
  }
  recycle() {
    for (let e of this._cellViews) e.recycle();
    this._model = null;
  }
  dispose() {
    if (!this._disposed) {
      for (let e of this._cellViews) e.dispose();
      this._cellViews = [];
      this._container.dispose();
      this._tableView = null;
      this._model = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  onDown = __name((e) => {
    if (!(this._model == null || this._tableView == null)) {
      this._model.hasFocus = true;
      this._tableView.trySelect(this.object, true);
      this.updateColor();
    }
  }, "onDown");
  onHoverOver = __name((e) => {
    if (!(this._model == null || this._tableView == null || this._model.hovered)) {
      this._tableView.onHover(this.object);
    }
  }, "onHoverOver");
  onHoverOut = __name((e) => {
    if (!(this._model == null || this._tableView == null)) {
      if (this._model.hovered && !TableRowView.windowIsChild(this._container, e.related)) {
        this._tableView.onHover(null);
      }
    }
  }, "onHoverOut");
  onClickAway = __name((e) => {
    if (this._model != null) {
      this._model.hasFocus = TableRowView.windowIsChild(this._container, e.related);
      this.updateColor();
    }
  }, "onClickAway");
  updateColor() {
    if (this._model == null) return;
    let e;
    if (this._model.selected) {
      e = this._model.hasFocus ? TableRowView.COLOR_SELECTED_FOCUSED : TableRowView.COLOR_SELECTED;
    } else {
      e = this._model.i % 2 === 0 ? TableRowView.COLOR_EVEN_ROW : TableRowView.COLOR_ODD_ROW;
    }
    this._container.color = 4278190080 ^ e;
  }
  static windowIsChild(e, t) {
    if (e == null || t == null) return false;
    if (e === t) return true;
    if (e.children != null) {
      for (let r of e.children) if (TableRowView.windowIsChild(r, t)) return true;
    } else if (e.numChildren != null) {
      let r = e;
      for (let a = 0; a < r.numChildren; a += 1) if (TableRowView.windowIsChild(r.getChildAt(a), t)) return true;
    } else if (e.numListItems != null) {
      let r = e;
      for (let a = 0; a < r.numListItems; a += 1) if (TableRowView.windowIsChild(r.getListItemAt(a), t)) return true;
    } else if (e.numSelectables != null) {
      let r = e;
      for (let a = 0; a < r.numSelectables; a += 1)
        if (TableRowView.windowIsChild(r.getSelectableAt(a), t)) return true;
    }
    return false;
  }
};
