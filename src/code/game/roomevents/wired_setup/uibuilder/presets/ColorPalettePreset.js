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
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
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
  set color(color) {
    color >>>= 0;
    this._color = this._colors.includes(color) ? color : this._colors[0];
    this._palette.bitmapWindow.bitmap = this.renderPalette();
  }
  onPaletteClicked(windowMouseEvent) {
    let cellStep = ColorPalettePreset.CELL_SIZE + ColorPalettePreset.GAP;
    let column = (windowMouseEvent.localX / cellStep) | 0;
    let row = (windowMouseEvent.localY / cellStep) | 0;
    if (
      column >= this._columns ||
      row >= this._rows ||
      windowMouseEvent.localX % cellStep >= ColorPalettePreset.CELL_SIZE ||
      windowMouseEvent.localY % cellStep >= ColorPalettePreset.CELL_SIZE
    )
      return;
    let index = row * this._columns + column;
    if (index < this._colors.length) {
      this.color = this._colors[index];
      this._onColorSelected?.(this._color);
    }
  }
  renderPalette() {
    let CELL_SIZE = ColorPalettePreset.CELL_SIZE;
    let cellStep = CELL_SIZE + ColorPalettePreset.GAP;
    let bitmapData = new BitmapData(this.paletteWidth, this.paletteHeight, true, 0);
    for (let i = 0; i < this._colors.length; i++) {
      let x = (i % this._columns) * cellStep;
      let y = ((i / this._columns) | 0) * cellStep;
      let isSelected = this._colors[i] === this._color;
      bitmapData.fillRect(new FlashRectangle(x, y, CELL_SIZE, CELL_SIZE), isSelected ? 4294967295 : 4283782485);
      let inset = isSelected ? 2 : 1;
      if (isSelected) {
        bitmapData.fillRect(new FlashRectangle(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2), 4278190080);
      }
      bitmapData.fillRect(
        new FlashRectangle(x + inset, y + inset, CELL_SIZE - inset * 2, CELL_SIZE - inset * 2),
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
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._palette.resizeToWidth(width);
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
