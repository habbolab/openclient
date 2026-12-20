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
    let tooltipCaption = "";
    if (this._type === TransactionItemView.TYPE_FURNI) {
      tooltipCaption = TransactionItemView.getChestBasedItemName(
        this._chestBasedItemSample,
        this._controller.localizationManager,
        this._controller.sessionDataManager,
      );
    } else {
      if (this._type === TransactionItemView.TYPE_COINS) {
        tooltipCaption = "${wiredcontracts.element.type.0}";
      } else {
        if (this._type === TransactionItemView.TYPE_INCOMPLETE_DATA) {
          tooltipCaption = "${wiredchests.log_details.incomplete_data}";
        }
      }
    }
    this._window.toolTipCaption = tooltipCaption;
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
  onOut = __name((windowEvent) => {
    this._hovered = false;
    this.updateColoring();
  }, "onOut");
  onOver = __name((windowEvent) => {
    this._hovered = true;
    this.updateColoring();
  }, "onOver");
  static initChestBasedIconUI(itemView, chestItem) {
    if (chestItem == null) {
      itemView.ltdBackgroundBitmap.visible = false;
      itemView.ltdOverlayWidget.visible = false;
      itemView.rarityOverlayWidget.visible = false;
      itemView.furniIcon.visible = false;
      return;
    }
    itemView.furniIcon.visible = true;
    let stuffData = chestItem.stuffData;
    let isLimitedEdition = stuffData.uniqueSerialNumber > 0;
    itemView.ltdBackgroundBitmap.visible = isLimitedEdition;
    itemView.ltdOverlayWidget.visible = isLimitedEdition;
    if (isLimitedEdition) {
      let widget = itemView.ltdOverlayWidget.widget;
      if (widget != null) {
        widget.serialNumber = stuffData.uniqueSerialNumber;
        widget.seriesSize = stuffData.uniqueSeriesSize;
      }
    }
    let isMonsterPlantSeed = chestItem.specialType === FurniCategory.MONSTERPLANT_SEED;
    itemView.rarityOverlayWidget.visible = isMonsterPlantSeed;
    if (isMonsterPlantSeed) {
      let widget = itemView.rarityOverlayWidget.widget;
      if (widget != null) {
        widget.rarityLevel = stuffData.rarityLevel;
      }
    }
    let widget = itemView.furniIcon.widget;
    if (widget != null) {
      widget.productInfo = {
        productTypeId: chestItem.type.isWallItem ? 0 : 1,
        itemTypeId: `${chestItem.type.typeId}`,
        extraData: chestItem.type.legacyPosterId,
        petFigureString: "",
        botFigureString: "",
        figureSetIds: [],
      };
    }
  }
  static getChestBasedItemName(chestItem, localizationManager, sessionDataManager) {
    let itemData;
    let type = chestItem.type;
    if (type.isWallItem) {
      if (chestItem.specialType === FurniCategory.POSTER && type.legacyPosterId !== "")
        return localizationManager.getLocalization(`poster_${type.legacyPosterId}_name`);
      itemData = sessionDataManager.getWallItemData(type.typeId);
    } else itemData = sessionDataManager.getFloorItemData(type.typeId);
    return itemData == null ? "(missing item name)" : itemData.localizedName;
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
