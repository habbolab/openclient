var TableRowView = class TableRowView {
  constructor(tableView, model) {
    this._tableView = tableView;
    this._model = model;
    this._container = this._tableView.rowTemplate.clone();
    this.updateWidth();
    for (let column of this._tableView.columns) {
      let tableCell = this.object.getTableCell(column.id);
      let tableCellView = new TableCellView(this._tableView, this, column.id, tableCell);
      this._cellViews.push(tableCellView);
      this._container.addListItem(tableCellView.container);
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
  objectUpdated(previousObject, object) {
    let columnIndex = 0;
    for (let column of this._tableView.columns) {
      if (object.isPropertyUpdated(column.id, previousObject)) {
        let tableCell = object.getTableCell(column.id);
        this._cellViews[columnIndex]?.update(tableCell);
      }
      columnIndex += 1;
    }
  }
  reuse(model) {
    this._model = model;
    let columnIndex = 0;
    for (let column of this._tableView.columns) {
      let tableCell = this.object.getTableCell(column.id);
      this._cellViews[columnIndex]?.reuse(tableCell);
      columnIndex += 1;
    }
    this.updateColor();
  }
  updateWidth() {
    if (!(this._tableView == null || this.container.width === this._tableView.rowWidth)) {
      this.container.width = this._tableView.rowWidth;
      for (let cellView of this._cellViews) cellView.updateWidth();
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
    for (let cellView of this._cellViews) cellView.recycle();
    this._model = null;
  }
  dispose() {
    if (!this._disposed) {
      for (let cellView of this._cellViews) cellView.dispose();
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
  onDown = __name((event) => {
    if (!(this._model == null || this._tableView == null)) {
      this._model.hasFocus = true;
      this._tableView.trySelect(this.object, true);
      this.updateColor();
    }
  }, "onDown");
  onHoverOver = __name((event) => {
    if (!(this._model == null || this._tableView == null || this._model.hovered)) {
      this._tableView.onHover(this.object);
    }
  }, "onHoverOver");
  onHoverOut = __name((event) => {
    if (!(this._model == null || this._tableView == null)) {
      if (this._model.hovered && !TableRowView.windowIsChild(this._container, event.related)) {
        this._tableView.onHover(null);
      }
    }
  }, "onHoverOut");
  onClickAway = __name((event) => {
    if (this._model != null) {
      this._model.hasFocus = TableRowView.windowIsChild(this._container, event.related);
      this.updateColor();
    }
  }, "onClickAway");
  updateColor() {
    if (this._model == null) return;
    let color;
    if (this._model.selected) {
      color = this._model.hasFocus ? TableRowView.COLOR_SELECTED_FOCUSED : TableRowView.COLOR_SELECTED;
    } else {
      color = this._model.i % 2 === 0 ? TableRowView.COLOR_EVEN_ROW : TableRowView.COLOR_ODD_ROW;
    }
    this._container.color = 4278190080 ^ color;
  }
  static windowIsChild(parent, child) {
    if (parent == null || child == null) return false;
    if (parent === child) return true;
    if (parent.children != null) {
      for (let childWindow of parent.children) if (TableRowView.windowIsChild(childWindow, child)) return true;
    } else if (parent.numChildren != null) {
      let container = parent;
      for (let i = 0; i < container.numChildren; i += 1)
        if (TableRowView.windowIsChild(container.getChildAt(i), child)) return true;
    } else if (parent.numListItems != null) {
      let itemList = parent;
      for (let i = 0; i < itemList.numListItems; i += 1)
        if (TableRowView.windowIsChild(itemList.getListItemAt(i), child)) return true;
    } else if (parent.numSelectables != null) {
      let selectableGroup = parent;
      for (let i = 0; i < selectableGroup.numSelectables; i += 1)
        if (TableRowView.windowIsChild(selectableGroup.getSelectableAt(i), child)) return true;
    }
    return false;
  }
};
