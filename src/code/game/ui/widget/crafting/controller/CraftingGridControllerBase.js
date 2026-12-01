var CraftingGridControllerBase = class {
  constructor(e) {
    this._widget = e;
  }
  static {
    __name(this, "CraftingGridControllerBase");
  }
  dispose() {
    this._widget = null;
  }
  get mainWindow() {
    return this._widget?.window ?? null;
  }
  getItemTemplate() {
    return this._widget?.itemTemplate ?? null;
  }
};
