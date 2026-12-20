var MessageEditorColorSwatchView = class {
  constructor(window, tagName, rgb, swatchRgb, toolTipCaption, onColorSelected, onHoverChanged) {
    this._window = window;
    this._tagName = tagName;
    this._rgb = rgb;
    this._onColorSelected = onColorSelected;
    this._onHoverChanged = onHoverChanged;
    this._rgb >>>= 0;
    swatchRgb >>>= 0;
    this.swatchColor.color = (4278190080 | swatchRgb) >>> 0;
    window.toolTipCaption = toolTipCaption;
    window.addEventListener(WindowMouseEvent.CLICK, this.onWindowClick);
    window.addEventListener(WindowMouseEvent.OVER, this.onOver);
    window.addEventListener(WindowMouseEvent.OUT, this.onOut);
  }
  static {
    __name(this, "MessageEditorColorSwatchView");
  }
  get window() {
    return this._window;
  }
  onWindowClick = __name((...args) => {
    this._onColorSelected(this._tagName, this._rgb);
  }, "onWindowClick");
  onOver = __name((...args) => {
    this._onHoverChanged(true);
  }, "onOver");
  onOut = __name((...args) => {
    this._onHoverChanged(false);
  }, "onOut");
  dispose() {
    if (this._window != null) {
      this._window.removeEventListener(WindowMouseEvent.CLICK, this.onWindowClick);
      this._window.removeEventListener(WindowMouseEvent.OVER, this.onOver);
      this._window.removeEventListener(WindowMouseEvent.OUT, this.onOut);
      this._window.dispose();
      this._window = this._tagName = this._onColorSelected = this._onHoverChanged = null;
    }
  }
  get swatchColor() {
    return this._window.findChildByName("swatch_color");
  }
};
