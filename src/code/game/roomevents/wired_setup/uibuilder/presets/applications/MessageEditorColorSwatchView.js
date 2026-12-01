var MessageEditorColorSwatchView = class {
  constructor(e, t, r, a, s, o, d) {
    this._window = e;
    this._tagName = t;
    this._rgb = r;
    this._onColorSelected = o;
    this._onHoverChanged = d;
    this._rgb >>>= 0;
    a >>>= 0;
    this.swatchColor.color = (4278190080 | a) >>> 0;
    e.toolTipCaption = s;
    e.addEventListener(WindowMouseEvent.CLICK, this.onWindowClick);
    e.addEventListener(WindowMouseEvent.OVER, this.onOver);
    e.addEventListener(WindowMouseEvent.OUT, this.onOut);
  }
  static {
    __name(this, "MessageEditorColorSwatchView");
  }
  get window() {
    return this._window;
  }
  onWindowClick = __name((...e) => {
    this._onColorSelected(this._tagName, this._rgb);
  }, "onWindowClick");
  onOver = __name((...e) => {
    this._onHoverChanged(true);
  }, "onOver");
  onOut = __name((...e) => {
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
