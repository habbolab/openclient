var ItemTypeSelectionSection = class extends AbstractSectionPreset {
  static {
    __name(this, "ItemTypeSelectionSection");
  }
  _itemTypeSelectionPreset;
  _previewer;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset() {
    this._itemTypeSelectionPreset = this._presetManager.createItemTypeSelectionPreset();
    this._previewer = this._presetManager.createChestItemIconPreviewerPreset();
    let e = new SectionParam();
    e.addHeaderOption(this._previewer.floatVertically());
    this.initializeSection("${wiredcontracts.element.itemtype.selection}", this._itemTypeSelectionPreset, e);
    this._itemTypeSelectionPreset.addListener(this.onItemTypeSelected);
  }
  onItemTypeSelected = __name((e) => {
    this._previewer.item = e;
  }, "onItemTypeSelected");
  get selectedItem() {
    return this._itemTypeSelectionPreset.selectedItem;
  }
  get furniDataForSelectedItem() {
    return this._itemTypeSelectionPreset.furniDataForSelectedItem;
  }
  resetInteractions() {
    this._itemTypeSelectionPreset.resetInteractions();
  }
  set selectedItem(e) {
    this._itemTypeSelectionPreset.selectedItem = e;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._itemTypeSelectionPreset = null;
      this._previewer = null;
    }
  }
};
