var ItemTypeSelectionSection = class extends AbstractSectionPreset {
  static {
    __name(this, "ItemTypeSelectionSection");
  }
  _itemTypeSelectionPreset;
  _previewer;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset() {
    this._itemTypeSelectionPreset = this._presetManager.createItemTypeSelectionPreset();
    this._previewer = this._presetManager.createChestItemIconPreviewerPreset();
    let sectionParam = new SectionParam();
    sectionParam.addHeaderOption(this._previewer.floatVertically());
    this.initializeSection("${wiredcontracts.element.itemtype.selection}", this._itemTypeSelectionPreset, sectionParam);
    this._itemTypeSelectionPreset.addListener(this.onItemTypeSelected);
  }
  onItemTypeSelected = __name((chestItemType) => {
    this._previewer.item = chestItemType;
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
  set selectedItem(chestItemType) {
    this._itemTypeSelectionPreset.selectedItem = chestItemType;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._itemTypeSelectionPreset = null;
      this._previewer = null;
    }
  }
};
