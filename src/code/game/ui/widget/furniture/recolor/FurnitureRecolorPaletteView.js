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
  setColors(e) {
    let t = new Set(e.map((r) => r >>> 0));
    for (let r of this._items.values())
      if (!t.has(r.color)) {
        this.removeColor(r.color);
      }
    for (let r of e) this.addColor(r >>> 0);
  }
  addColor(e) {
    if (this._items.has(e)) return;
    let t =
      FurnitureRecolorPaletteView.ITEM_POOL.length > 0
        ? FurnitureRecolorPaletteView.ITEM_POOL.pop()
        : new FurnitureRecolorSwatchView(this._template);
    t.initialize(e, this._onColorSelected);
    t.selected = e === this._selectedColor;
    this._items.set(e, t);
    this._grid.addGridItem(t.window);
  }
  removeColor(e) {
    let t = this._items.get(e);
    if (t != null) {
      this._grid.removeGridItem(t.window);
      this._items.delete(e);
      t.recycle();
      FurnitureRecolorPaletteView.ITEM_POOL.push(t);
    }
  }
  set selectedColor(selectedColor) {
    selectedColor >>>= 0;
    let t = this._items.get(this._selectedColor);
    if (t != null) {
      t.selected = false;
    }
    this._selectedColor = selectedColor;
    let r = this._items.get(selectedColor);
    if (r != null) {
      r.selected = true;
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
