var RecyclerPrizesCatalogWidget = class RecyclerPrizesCatalogWidget extends CatalogWidget {
  static {
    __name(this, "RecyclerPrizesCatalogWidget");
  }
  static STAR_LEVELS = ["bronze", "silver", "gold", "diamond", "ruby", "pink", "green", "grey"];
  _prizes = null;
  _itemList = null;
  _gridItemLayout = null;
  _levelItemLayout = null;
  _selectedGridItem = null;
  dispose() {
    this._prizes = null;
    this._itemList = null;
    this._gridItemLayout = null;
    this._levelItemLayout = null;
    this._selectedGridItem = null;
    super.dispose();
  }
  init() {
    if (!super.init()) return false;
    this._itemList = this.window?.findChildByName("itemList");
    let gridItem = this.catalog?.assets.getAssetByName("gridItem");
    let prizesWidgetLevelItem = this.catalog?.assets.getAssetByName("recyclerPrizesWidgetLevelItem");
    this._gridItemLayout = gridItem?.content ?? null;
    this._levelItemLayout = prizesWidgetLevelItem?.content ?? null;
    let prizeTable = this.recycler?.getPrizeTable(this.onPrizesReceived);
    if (prizeTable != null) {
      this.onPrizesReceived(prizeTable);
    }
    return true;
  }
  select(selectedGridItem, updateColours) {
    if (selectedGridItem == null) return;
    this._selectedGridItem?.deactivate();
    this._selectedGridItem = selectedGridItem;
    selectedGridItem.activate();
    let productView = this.window?.findChildByName("productView");
    let productItem = selectedGridItem;
    this.viewProduct(
      this.page?.viewer.roomEngine ?? null,
      productView,
      productItem.productItemType,
      productItem.productItemTypeId,
      productItem.title,
      "",
    );
  }
  startDragAndDrop(productGridItem) {
    return false;
  }
  viewProduct(roomEngine, productView, productItemType, productItemTypeId, title, description) {
    let widget = productView?.findChildByName("product_viewer")?.widget;
    if (widget != null) {
      widget.productInfo = new RecycleRewardDisplayWrapper(productItemType, productItemTypeId);
    }
    let ctlgProductName = productView?.findChildByName("ctlg_product_name");
    let ctlgDescription = productView?.findChildByName("ctlg_description");
    if (ctlgProductName != null) {
      ctlgProductName.caption = title;
    }
    if (ctlgDescription != null) {
      ctlgDescription.caption = description || "";
    }
  }
  get recycler() {
    return this.catalog?.getRecycler() ?? null;
  }
  get catalog() {
    return this.page?.viewer.catalog ?? null;
  }
  onPrizesReceived = __name((prizes) => {
    if (prizes != null) {
      this._prizes = prizes;
      this.populateItemGrid();
      if ((this._prizes[0]?.prizes.length ?? 0) > 0) {
        this.select(this._prizes[0].prizes[0], false);
      }
    }
  }, "onPrizesReceived");
  populateItemGrid() {
    for (let prizeLevelContainer of this._prizes ?? []) this.createLevelItem(prizeLevelContainer);
  }
  createLevelItem(prizeLevelContainer) {
    if (this._itemList == null || this._levelItemLayout == null) return;
    let levelItem = this.catalog?.windowManager.buildFromXML(this._levelItemLayout);
    if (levelItem == null) return;
    this._itemList.addListItem(levelItem);
    let levelTitle = levelItem.findChildByName("level_title");
    if (levelTitle != null) {
      levelTitle.caption =
        this.catalog?.localization?.getLocalization(`recycler.prizes.category.${prizeLevelContainer.prizeLevelId}`) ??
        "";
    }
    let levelChances = levelItem.findChildByName("level_chances");
    if (levelChances != null) {
      if (prizeLevelContainer.prizeLevelId === 1) {
        levelChances.visible = false;
      } else {
        levelChances.visible = true;
        levelChances.caption =
          this.catalog?.localization?.getLocalizationWithParams(
            "recycler.prizes.odds",
            "",
            "odds",
            `1:${prizeLevelContainer.probabilityDenominator}`,
          ) ?? "";
      }
    }
    let levelSplitter = levelItem.findChildByName("level_splitter");
    if (levelSplitter != null) {
      levelSplitter.visible = prizeLevelContainer.prizeLevelId > 1;
    }
    let starIcon = levelItem.findChildByName("star_icon");
    if (starIcon != null) {
      starIcon.assetUri = `star_small_${RecyclerPrizesCatalogWidget.STAR_LEVELS[prizeLevelContainer.prizeLevelId - 1] ?? RecyclerPrizesCatalogWidget.STAR_LEVELS[0]}`;
    }
    let itemGrid = levelItem.findChildByName("itemGrid");
    for (let prizeContainer of prizeLevelContainer.prizes) this.createPrizeItem(prizeContainer, itemGrid);
  }
  createPrizeItem(prizeContainer, itemGridWindow) {
    if (prizeContainer == null || itemGridWindow == null || itemGridWindow.disposed || this._gridItemLayout == null)
      return;
    let gridItem = this.catalog?.windowManager.buildFromXML(this._gridItemLayout);
    if (gridItem == null) return;
    let clubLevelIcon = gridItem.findChildByName("clubLevelIcon");
    if (clubLevelIcon != null) {
      clubLevelIcon.visible = false;
    }
    prizeContainer.view = gridItem;
    prizeContainer.grid = this;
    prizeContainer.setIcon(this.page?.viewer.roomEngine ?? null);
    itemGridWindow.addGridItem(gridItem);
    itemGridWindow.height = itemGridWindow.scrollableRegion.height;
    if (prizeContainer instanceof DealPrizeContainer) {
      itemGridWindow.width = itemGridWindow.scrollableRegion.width;
    }
  }
};
