var HierarchicalDropdownRow = class HierarchicalDropdownRow {
  static {
    __name(this, "HierarchicalDropdownRow");
  }
  static POOL = [];
  _column = null;
  _option = null;
  _index = 0;
  _hovered = false;
  _selected = false;
  window;
  constructor(template) {
    this.window = template.clone();
    this.window.addEventListener(WindowMouseEvent.OVER, () => this._column?.hover(this));
    this.window.addEventListener(WindowMouseEvent.CLICK, () => this._column?.choose(this));
  }
  static obtain(template, column, option, index, selected) {
    let row = this.POOL.pop() ?? new HierarchicalDropdownRow(template);
    row._column = column;
    row._option = option;
    row._index = index;
    row._selected = selected;
    row.labelTextField.text = option.label;
    row.arrow.visible = option.isBranch;
    row.window.interactiveCursorDisabled = !option.isBranch && option.value == null;
    row.labelTextField.blend = row.window.interactiveCursorDisabled ? 0.5 : 1;
    row.updateColor();
    return row;
  }
  resizeToWidth(width) {
    this.window.width = width;
    this.labelTextField.width = Math.max(0, width - 30);
    this.arrow.x = width - 16;
  }
  set hovered(hovered) {
    this._hovered = hovered;
    this.updateColor();
  }
  updateColor() {
    this.window.color = this._hovered
      ? 4292927712
      : this._selected
        ? 4290306812
        : this._index % 2 === 0
          ? 4293914607
          : 4294638330;
  }
  recycle() {
    this._column = null;
    this._option = null;
    this._index = 0;
    this._hovered = false;
    this._selected = false;
    this.window.setStateFlag(
      WindowState.WINDOW_STATE_ACTIVE |
        WindowState.WINDOW_STATE_FOCUSED |
        WindowState.WINDOW_STATE_HOVERING |
        WindowState.WINDOW_STATE_SELECTED |
        WindowState.WINDOW_STATE_PRESSED,
      false,
    );
    HierarchicalDropdownRow.POOL.push(this);
  }
  get option() {
    return this._option;
  }
  get labelTextField() {
    return this.window.findChildByName("node_label");
  }
  get arrow() {
    return this.window.findChildByName("branch_arrow");
  }
};
