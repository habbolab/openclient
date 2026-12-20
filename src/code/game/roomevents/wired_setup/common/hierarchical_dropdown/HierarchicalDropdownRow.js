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
  constructor(e) {
    this.window = e.clone();
    this.window.addEventListener(WindowMouseEvent.OVER, () => this._column?.hover(this));
    this.window.addEventListener(WindowMouseEvent.CLICK, () => this._column?.choose(this));
  }
  static obtain(e, t, r, a, s) {
    let o = this.POOL.pop() ?? new HierarchicalDropdownRow(e);
    o._column = t;
    o._option = r;
    o._index = a;
    o._selected = s;
    o.labelTextField.text = r.label;
    o.arrow.visible = r.isBranch;
    o.window.interactiveCursorDisabled = !r.isBranch && r.value == null;
    o.labelTextField.blend = o.window.interactiveCursorDisabled ? 0.5 : 1;
    o.updateColor();
    return o;
  }
  resizeToWidth(e) {
    this.window.width = e;
    this.labelTextField.width = Math.max(0, e - 30);
    this.arrow.x = e - 16;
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
