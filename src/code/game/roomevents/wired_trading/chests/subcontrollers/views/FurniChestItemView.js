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
  constructor(e) {
    this._window = e.clone();
    this._window.addEventListener(WindowMouseEvent.CLICK, this.onClick);
    this._window.addEventListener(WindowMouseEvent.OVER, this.onOver);
    this._window.addEventListener(WindowMouseEvent.OUT, this.onOut);
  }
  get window() {
    return this._window;
  }
  initialize(e, t) {
    this._chestView = e;
    this._storages = t;
    this.initializeUI();
  }
  get numItems() {
    return this._storages == null || this._storages.length === 0 ? 0 : this._storages.length;
  }
  peek() {
    return this._storages == null || this._storages.length === 0 ? null : this._storages[0];
  }
  remove(e) {
    let t = this._storages.indexOf(e);
    if (t !== -1) {
      this._storages.splice(t, 1);
    }
    this.updateUI();
  }
  add(e) {
    this._storages.push(e);
    this.updateUI();
  }
  initializeUI() {
    let e = this.peek();
    if (e != null) {
      FurniChestItemView.initChestBasedIconUI(this, e);
      this.updateUI();
      this.updateColoring();
    }
  }
  static initChestBasedIconUI(e, t) {
    if (t == null) {
      e.ltdBackgroundBitmap.visible = false;
      e.ltdOverlayWidget.visible = false;
      e.rarityOverlayWidget.visible = false;
      e.furniIcon.visible = false;
      return;
    }
    e.furniIcon.visible = true;
    let r = t.stuffData;
    let a = r.uniqueSerialNumber > 0;
    e.ltdBackgroundBitmap.visible = a;
    e.ltdOverlayWidget.visible = a;
    if (a) {
      let d = e.ltdOverlayWidget.widget;
      if (d != null) {
        d.serialNumber = r.uniqueSerialNumber;
        d.seriesSize = r.uniqueSeriesSize;
      }
    }
    let s = t.specialType === FurniCategory.MONSTERPLANT_SEED;
    e.rarityOverlayWidget.visible = s;
    if (s) {
      let d = e.rarityOverlayWidget.widget;
      if (d != null) {
        d.rarityLevel = r.rarityLevel;
      }
    }
    let o = e.furniIcon.widget;
    if (o != null) {
      o.productInfo = new ChestViewItemTypeRenderableWrapper(t.type);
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
