var FurniChestItemView = class FurniChestItemView {
  static {
    __name(this, "FurniChestItemView");
  }
  static NOT_HOVERED_COLOR = 13355979;
  static HOVERED_COLOR = 14079702;
  _disposed = false;
  _storages = null;
  _chestView = null;
  _active = false;
  _hovered = false;
  _window;
  constructor(regionWindow) {
    this._window = regionWindow.clone();
    this._window.addEventListener(WindowMouseEvent.CLICK, this.onClick);
    this._window.addEventListener(WindowMouseEvent.OVER, this.onOver);
    this._window.addEventListener(WindowMouseEvent.OUT, this.onOut);
  }
  get window() {
    return this._window;
  }
  initialize(chestView, storages) {
    this._chestView = chestView;
    this._storages = storages;
    this.initializeUI();
  }
  get numItems() {
    return this._storages == null || this._storages.length === 0 ? 0 : this._storages.length;
  }
  peek() {
    return this._storages == null || this._storages.length === 0 ? null : this._storages[0];
  }
  remove(chestStorage) {
    let index = this._storages.indexOf(chestStorage);
    if (index !== -1) {
      this._storages.splice(index, 1);
    }
    this.updateUI();
  }
  add(chestStorage) {
    this._storages.push(chestStorage);
    this.updateUI();
  }
  initializeUI() {
    let chestStorage = this.peek();
    if (chestStorage != null) {
      FurniChestItemView.initChestBasedIconUI(this, chestStorage);
      this.updateUI();
      this.updateColoring();
    }
  }
  static initChestBasedIconUI(furniChestItemView, chestStorage) {
    if (chestStorage == null) {
      furniChestItemView.ltdBackgroundBitmap.visible = false;
      furniChestItemView.ltdOverlayWidget.visible = false;
      furniChestItemView.rarityOverlayWidget.visible = false;
      furniChestItemView.furniIcon.visible = false;
      return;
    }
    furniChestItemView.furniIcon.visible = true;
    let stuffData = chestStorage.stuffData;
    let isLimitedEdition = stuffData.uniqueSerialNumber > 0;
    furniChestItemView.ltdBackgroundBitmap.visible = isLimitedEdition;
    furniChestItemView.ltdOverlayWidget.visible = isLimitedEdition;
    if (isLimitedEdition) {
      let widget = furniChestItemView.ltdOverlayWidget.widget;
      if (widget != null) {
        widget.serialNumber = stuffData.uniqueSerialNumber;
        widget.seriesSize = stuffData.uniqueSeriesSize;
      }
    }
    let isMonsterPlantSeed = chestStorage.specialType === FurniCategory.MONSTERPLANT_SEED;
    furniChestItemView.rarityOverlayWidget.visible = isMonsterPlantSeed;
    if (isMonsterPlantSeed) {
      let widget = furniChestItemView.rarityOverlayWidget.widget;
      if (widget != null) {
        widget.rarityLevel = stuffData.rarityLevel;
      }
    }
    let widget = furniChestItemView.furniIcon.widget;
    if (widget != null) {
      widget.productInfo = new ChestViewItemTypeRenderableWrapper(chestStorage.type);
    }
  }
  updateUI() {
    if (this.numItems > 1) {
      this.numberContainer.visible = true;
      this.furniQuantity.text = String(this.numItems);
    } else {
      this.numberContainer.visible = false;
    }
  }
  updateColoring() {
    this.focusOutline.visible = this._active;
    this.border.color = this._hovered ? FurniChestItemView.HOVERED_COLOR : FurniChestItemView.NOT_HOVERED_COLOR;
  }
  onOut = __name(() => {
    this._hovered = false;
    this.updateColoring();
  }, "onOut");
  onOver = __name(() => {
    this._hovered = true;
    this.updateColoring();
  }, "onOver");
  onClick = __name(() => {
    this._chestView?.selectItemView(this);
  }, "onClick");
  activate() {
    this._active = true;
    this.updateColoring();
  }
  deactivate() {
    this._active = false;
    this.updateColoring();
  }
  recycle() {
    this._storages = null;
    this._active = false;
    this._hovered = false;
    this._chestView = null;
  }
  get chestBasedItemSample() {
    return this.peek();
  }
  dispose() {
    if (!this._disposed) {
      this._storages = null;
      this._window?.dispose();
      this._window = null;
      this._active = false;
      this._hovered = false;
      this._chestView = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get border() {
    return this._window.findChildByName("border");
  }
  get focusOutline() {
    return this._window.findChildByName("outline_focus");
  }
  get ltdBackgroundBitmap() {
    return this._window.findChildByName("unique_item_background_bitmap");
  }
  get furniIcon() {
    return this._window.findChildByName("furni_icon");
  }
  get numberContainer() {
    return this._window.findChildByName("number_container");
  }
  get furniQuantity() {
    return this._window.findChildByName("furni_quantity");
  }
  get ltdOverlayWidget() {
    return this._window.findChildByName("unique_item_overlay_container");
  }
  get rarityOverlayWidget() {
    return this._window.findChildByName("rarity_item_overlay_container");
  }
};
