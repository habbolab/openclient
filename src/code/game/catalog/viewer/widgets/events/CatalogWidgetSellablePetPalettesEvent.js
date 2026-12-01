var CatalogWidgetSellablePetPalettesEvent = class extends CatalogWidgetEvent {
  constructor(t, r, a = false, s = false) {
    super(CatalogWidgetEventEnum.SELLABLE_PET_PALETTES, a, s);
    this._productCode = t;
    this._sellablePalettes = r;
  }
  static {
    __name(this, "CatalogWidgetSellablePetPalettesEvent");
  }
  get productCode() {
    return this._productCode;
  }
  get sellablePalettes() {
    return this._sellablePalettes;
  }
};
