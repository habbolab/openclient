var TransactionItemView = class TransactionItemView {
  constructor(regionWindow, controller) {
    this._controller = controller;
    this._window = regionWindow.clone();
    this._window.addEventListener(WindowMouseEvent.OVER, this.onOver);
    this._window.addEventListener(WindowMouseEvent.OUT, this.onOut);
  }
  static {
    __name(this, "TransactionItemView");
  }
  static TYPE_FURNI = 0;
  static TYPE_COINS = 1;
  static TYPE_INCOMPLETE_DATA = 2;
  _disposed = false;
  _count = 0;
  _type = 0;
  _itemType = null;
  _chestBasedItemSample = null;
  _hovered = false;
  _window;
  get window() {
    return this._window;
  }
  get chestBasedItemSample() {
    return this._chestBasedItemSample;
  }
  get disposed() {
    return this._disposed;
  }
  get numItems() {
    return this._count;
  }
  initialize(count, type, itemType = null) {
    this._count = count;
    this._type = type;
    this._itemType = itemType;
    this._chestBasedItemSample = itemType == null ? null : new TransactionChestItemWrapper(itemType);
    let a = "";
    if (this._type === TransactionItemView.TYPE_FURNI) {
      a = TransactionItemView.getChestBasedItemName(
        this._chestBasedItemSample,
        this._controller.localizationManager,
        this._controller.sessionDataManager,
      );
    } else {
      if (this._type === TransactionItemView.TYPE_COINS) {
        a = "${wiredcontracts.element.type.0}";
      } else {
        if (this._type === TransactionItemView.TYPE_INCOMPLETE_DATA) {
          a = "${wiredchests.log_details.incomplete_data}";
        }
      }
    }
    this._window.toolTipCaption = a;
    this.initializeUI();
  }
  recycle() {
    this._hovered = false;
    this._count = 0;
    this._itemType = null;
    this._chestBasedItemSample = null;
  }
  dispose() {
    if (!this._disposed) {
      this._window?.dispose();
      this._window = null;
      this._hovered = false;
      this._count = 0;
      this._itemType = null;
      this._chestBasedItemSample = null;
      this._controller = null;
      this._disposed = true;
    }
  }
  initializeUI() {
    TransactionItemView.initChestBasedIconUI(this, this._chestBasedItemSample);
    this.coinsIcon.visible = this._type === TransactionItemView.TYPE_COINS;
    this.incompleteText.visible = this._type === TransactionItemView.TYPE_INCOMPLETE_DATA;
    this.updateUI();
    this.updateColoring();
  }
  updateUI() {
    if (this._type === TransactionItemView.TYPE_INCOMPLETE_DATA) {
      this.numberContainer.visible = false;
      this.incompleteText.fontSize = this.numItems >= 1e3 ? 12 : 16;
      this.incompleteText.text = `+${this.numItems}`;
      return;
    }
    if (this.numItems > 1) {
      this.numberContainer.visible = true;
      this.furniQuantity.text = `${this.numItems}`;
    } else {
      this.numberContainer.visible = false;
    }
  }
  updateColoring() {
    this.focusOutline.visible = false;
    this.border.color = this._hovered ? 14079702 : 13355979;
  }
  onOut = __name((e) => {
    this._hovered = false;
    this.updateColoring();
  }, "onOut");
  onOver = __name((e) => {
    this._hovered = true;
    this.updateColoring();
  }, "onOver");
  static initChestBasedIconUI(e, t) {
    if (t == null) {
      e.ltdBackgroundBitmap.visible = false;
      e.ltdOverlayWidget.visible = false;
      e.rarityOverlayWidget.visible = false;
      e.furniIcon.visible = false;
      return;
    }
    e.furniIcon.visible = true;
    let stuffData = t.stuffData;
    let a = stuffData.uniqueSerialNumber > 0;
    e.ltdBackgroundBitmap.visible = a;
    e.ltdOverlayWidget.visible = a;
    if (a) {
      let widget = e.ltdOverlayWidget.widget;
      if (widget != null) {
        widget.serialNumber = stuffData.uniqueSerialNumber;
        widget.seriesSize = stuffData.uniqueSeriesSize;
      }
    }
    let s = t.specialType === FurniCategory.MONSTERPLANT_SEED;
    e.rarityOverlayWidget.visible = s;
    if (s) {
      let widget = e.rarityOverlayWidget.widget;
      if (widget != null) {
        widget.rarityLevel = stuffData.rarityLevel;
      }
    }
    let widget = e.furniIcon.widget;
    if (widget != null) {
      widget.productInfo = {
        productTypeId: t.type.isWallItem ? 0 : 1,
        itemTypeId: `${t.type.typeId}`,
        extraData: t.type.legacyPosterId,
        petFigureString: "",
        botFigureString: "",
        figureSetIds: [],
      };
    }
  }
  static getChestBasedItemName(e, t, r) {
    let a;
    let type = e.type;
    if (type.isWallItem) {
      if (e.specialType === FurniCategory.POSTER && type.legacyPosterId !== "")
        return t.getLocalization(`poster_${type.legacyPosterId}_name`);
      a = r.getWallItemData(type.typeId);
    } else a = r.getFloorItemData(type.typeId);
    return a == null ? "(missing item name)" : a.localizedName;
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
  get coinsIcon() {
    return this._window.findChildByName("coins_icon");
  }
  get incompleteText() {
    return this._window.findChildByName("incomplete_text");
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
