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
  setupPreset(colors, onColorSelected = null) {
    this._colors = colors;
    this._onColorSelected = onColorSelected;
    this._columns = Math.min(ColorPalettePreset.COLUMNS, colors.length) | 0;
    this._rows = Math.ceil(colors.length / this._columns) | 0;
    this._palette = this._presetManager.createClickableBitmapViewPreset((event) => this.onPaletteClicked(event));
    this._palette.setBitmapSize(this.paletteWidth, this.paletteHeight);
    this._palette.bitmapWindow.disposesBitmap = true;
    this.color = colors[0];
  }
  get color() {
    return this._color;
  }
  set color(e) {
    e >>>= 0;
    this._color = this._colors.includes(e) ? e : this._colors[0];
    this._palette.bitmapWindow.bitmap = this.renderPalette();
  }
  onPaletteClicked(windowMouseEvent) {
    let t = ColorPalettePreset.CELL_SIZE + ColorPalettePreset.GAP;
    let r = (windowMouseEvent.localX / t) | 0;
    let a = (windowMouseEvent.localY / t) | 0;
    if (
      r >= this._columns ||
      a >= this._rows ||
      windowMouseEvent.localX % t >= ColorPalettePreset.CELL_SIZE ||
      windowMouseEvent.localY % t >= ColorPalettePreset.CELL_SIZE
    )
      return;
    let s = a * this._columns + r;
    if (s < this._colors.length) {
      this.color = this._colors[s];
      this._onColorSelected?.(this._color);
    }
  }
  renderPalette() {
    let CELL_SIZE = ColorPalettePreset.CELL_SIZE;
    let t = CELL_SIZE + ColorPalettePreset.GAP;
    let bitmapData = new BitmapData(this.paletteWidth, this.paletteHeight, true, 0);
    for (let i = 0; i < this._colors.length; i++) {
      let s = (i % this._columns) * t;
      let o = ((i / this._columns) | 0) * t;
      let d = this._colors[i] === this._color;
      bitmapData.fillRect(new FlashRectangle(s, o, CELL_SIZE, CELL_SIZE), d ? 4294967295 : 4283782485);
      let c = d ? 2 : 1;
      if (d) {
        bitmapData.fillRect(new FlashRectangle(s + 1, o + 1, CELL_SIZE - 2, CELL_SIZE - 2), 4278190080);
      }
      bitmapData.fillRect(
        new FlashRectangle(s + c, o + c, CELL_SIZE - c * 2, CELL_SIZE - c * 2),
        4278190080 | this._colors[i],
      );
    }
    return bitmapData;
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
