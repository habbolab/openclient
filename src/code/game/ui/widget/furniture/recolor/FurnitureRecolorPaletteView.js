var FurnitureRecolorPaletteView = class FurnitureRecolorPaletteView {
  constructor(grid, template, onColorSelected) {
    this._grid = grid;
    this._template = template;
    this._onColorSelected = onColorSelected;
  }
  static {
    __name(this, "FurnitureRecolorPaletteView");
  }
  static ITEM_POOL = [];
  _items = new Map();
  _selectedColor = 16777215;
  _disposed = false;
  setColors(colors) {
    let colorSet = new Set(colors.map((color) => color >>> 0));
    for (let item of this._items.values())
      if (!colorSet.has(item.color)) {
        this.removeColor(item.color);
      }
    for (let color of colors) this.addColor(color >>> 0);
  }
  addColor(color) {
    if (this._items.has(color)) return;
    let item =
      FurnitureRecolorPaletteView.ITEM_POOL.length > 0
        ? FurnitureRecolorPaletteView.ITEM_POOL.pop()
        : new FurnitureRecolorSwatchView(this._template);
    item.initialize(color, this._onColorSelected);
    item.selected = color === this._selectedColor;
    this._items.set(color, item);
    this._grid.addGridItem(item.window);
  }
  removeColor(color) {
    let item = this._items.get(color);
    if (item != null) {
      this._grid.removeGridItem(item.window);
      this._items.delete(color);
      item.recycle();
      FurnitureRecolorPaletteView.ITEM_POOL.push(item);
    }
  }
  set selectedColor(selectedColor) {
    selectedColor >>>= 0;
    let previousItem = this._items.get(this._selectedColor);
    if (previousItem != null) {
      previousItem.selected = false;
    }
    this._selectedColor = selectedColor;
    let item = this._items.get(selectedColor);
    if (item != null) {
      item.selected = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._disposed = true;
      this.setColors([]);
      this._items = null;
      this._grid = null;
      this._template = null;
      this._onColorSelected = null;
    }
  }
};
