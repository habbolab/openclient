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
    let palette = column.palette;
    let nodeLabel = template.findChildByName("node_label");
    row.labelTextField.textColor = palette?.ink ?? nodeLabel.textColor;
    row.labelTextField.etchingColor = palette ? 0 : nodeLabel.etchingColor;
    row.arrow.color = palette ? (4278190080 | palette.arrow) >>> 0 : 4286019447;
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
    let palette = this._column?.palette;
    if (palette) {
      this.window.color = this._hovered
        ? palette.over
        : this._selected
          ? palette.choice
          : this._index % 2 === 0
            ? palette.stripe
            : palette.alternate;
      return;
    }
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
