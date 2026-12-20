var FurnitureRecolorSwatchView = class {
  static {
    __name(this, "FurnitureRecolorSwatchView");
  }
  _window;
  _color = 0;
  _onColorSelected = null;
  constructor(regionWindow) {
    this._window = regionWindow.clone();
  }
  initialize(color, onColorSelected) {
    this._color = color >>> 0;
    this._onColorSelected = onColorSelected;
    this.swatch.color = (4278190080 | this._color) >>> 0;
    this.selected = false;
    this._window.addEventListener(WindowMouseEvent.CLICK, this.onClick);
  }
  get color() {
    return this._color;
  }
  get window() {
    return this._window;
  }
  set selected(selected) {
    this.selection.visible = selected;
  }
  onClick = __name((event) => {
    this._onColorSelected(this._color);
  }, "onClick");
  recycle() {
    this._window.removeEventListener(WindowMouseEvent.CLICK, this.onClick);
    this.selected = false;
    this._onColorSelected = null;
    this._color = 0;
  }
  get swatch() {
    return this._window.findChildByName("color");
  }
  get selection() {
    return this._window.findChildByName("selection");
  }
};
