var ColorPalettePreset = class ColorPalettePreset extends WiredUIPreset {
  static {
    __name(this, "ColorPalettePreset");
  }
  static COLUMNS = 10;
  static CELL_SIZE = 18;
  static GAP = 3;
  _colors;
  _color = 0;
  _columns = 0;
  _rows = 0;
  _palette;
  _onColorSelected = null;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t = null) {
    this._colors = e;
    this._onColorSelected = t;
    this._columns = Math.min(ColorPalettePreset.COLUMNS, e.length) | 0;
    this._rows = Math.ceil(e.length / this._columns) | 0;
    this._palette = this._presetManager.createClickableBitmapViewPreset((r) => this.onPaletteClicked(r));
    this._palette.setBitmapSize(this.paletteWidth, this.paletteHeight);
    this._palette.bitmapWindow.disposesBitmap = true;
    this.color = e[0];
  }
  get color() {
    return this._color;
  }
  set color(e) {
    e >>>= 0;
    this._color = this._colors.includes(e) ? e : this._colors[0];
    this._palette.bitmapWindow.bitmap = this.renderPalette();
  }
  onPaletteClicked(e) {
    let t = ColorPalettePreset.CELL_SIZE + ColorPalettePreset.GAP;
    let r = (e.localX / t) | 0;
    let a = (e.localY / t) | 0;
    if (
      r >= this._columns ||
      a >= this._rows ||
      e.localX % t >= ColorPalettePreset.CELL_SIZE ||
      e.localY % t >= ColorPalettePreset.CELL_SIZE
    )
      return;
    let s = a * this._columns + r;
    if (s < this._colors.length) {
      this.color = this._colors[s];
      this._onColorSelected?.(this._color);
    }
  }
  renderPalette() {
    let e = ColorPalettePreset.CELL_SIZE;
    let t = e + ColorPalettePreset.GAP;
    let r = new BitmapData(this.paletteWidth, this.paletteHeight, true, 0);
    for (let a = 0; a < this._colors.length; a++) {
      let s = (a % this._columns) * t;
      let o = ((a / this._columns) | 0) * t;
      let d = this._colors[a] === this._color;
      r.fillRect(new FlashRectangle(s, o, e, e), d ? 4294967295 : 4283782485);
      let c = d ? 2 : 1;
      if (d) {
        r.fillRect(new FlashRectangle(s + 1, o + 1, e - 2, e - 2), 4278190080);
      }
      r.fillRect(new FlashRectangle(s + c, o + c, e - c * 2, e - c * 2), 4278190080 | this._colors[a]);
    }
    return r;
  }
  get paletteWidth() {
    return this._columns * ColorPalettePreset.CELL_SIZE + (this._columns - 1) * ColorPalettePreset.GAP;
  }
  get paletteHeight() {
    return this._rows * ColorPalettePreset.CELL_SIZE + (this._rows - 1) * ColorPalettePreset.GAP;
  }
  get window() {
    return this._palette.window;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._palette.resizeToWidth(e);
  }
  hasStaticWidth() {
    return true;
  }
  get staticWidth() {
    return this.paletteWidth;
  }
  get childPresets() {
    return [this._palette];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._palette = this._colors = null;
      this._onColorSelected = null;
    }
  }
};
