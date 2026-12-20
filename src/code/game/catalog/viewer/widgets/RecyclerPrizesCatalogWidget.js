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
    let assetByName = this.catalog?.assets.getAssetByName("gridItem");
    let assetByName2 = this.catalog?.assets.getAssetByName("recyclerPrizesWidgetLevelItem");
    this._gridItemLayout = assetByName?.content ?? null;
    this._levelItemLayout = assetByName2?.content ?? null;
    let prizeTable = this.recycler?.getPrizeTable(this.onPrizesReceived);
    if (prizeTable != null) {
      this.onPrizesReceived(prizeTable);
    }
    return true;
  }
  select(selectedGridItem, t) {
    if (selectedGridItem == null) return;
    this._selectedGridItem?.deactivate();
    this._selectedGridItem = selectedGridItem;
    selectedGridItem.activate();
    let childByName = this.window?.findChildByName("productView");
    let a = selectedGridItem;
    this.viewProduct(
      this.page?.viewer.roomEngine ?? null,
      childByName,
      a.productItemType,
      a.productItemTypeId,
      a.title,
      "",
    );
  }
  startDragAndDrop(productGridItem) {
    return false;
  }
  viewProduct(roomEngine, t, r, a, s, o) {
    let widget = t?.findChildByName("product_viewer")?.widget;
    if (widget != null) {
      widget.productInfo = new RecycleRewardDisplayWrapper(r, a);
    }
    let childByName = t?.findChildByName("ctlg_product_name");
    let childByName2 = t?.findChildByName("ctlg_description");
    if (childByName != null) {
      childByName.caption = s;
    }
    if (childByName2 != null) {
      childByName2.caption = o || "";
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
    for (let e of this._prizes ?? []) this.createLevelItem(e);
  }
  createLevelItem(prizeLevelContainer) {
    if (this._itemList == null || this._levelItemLayout == null) return;
    let t = this.catalog?.windowManager.buildFromXML(this._levelItemLayout);
    if (t == null) return;
    this._itemList.addListItem(t);
    let childByName = t.findChildByName("level_title");
    if (childByName != null) {
      childByName.caption =
        this.catalog?.localization?.getLocalization(`recycler.prizes.category.${prizeLevelContainer.prizeLevelId}`) ??
        "";
    }
    let childByName2 = t.findChildByName("level_chances");
    if (childByName2 != null) {
      if (prizeLevelContainer.prizeLevelId === 1) {
        childByName2.visible = false;
      } else {
        childByName2.visible = true;
        childByName2.caption =
          this.catalog?.localization?.getLocalizationWithParams(
            "recycler.prizes.odds",
            "",
            "odds",
            `1:${prizeLevelContainer.probabilityDenominator}`,
          ) ?? "";
      }
    }
    let childByName3 = t.findChildByName("level_splitter");
    if (childByName3 != null) {
      childByName3.visible = prizeLevelContainer.prizeLevelId > 1;
    }
    let o = t.findChildByName("star_icon");
    if (o != null) {
      o.assetUri = `star_small_${RecyclerPrizesCatalogWidget.STAR_LEVELS[prizeLevelContainer.prizeLevelId - 1] ?? RecyclerPrizesCatalogWidget.STAR_LEVELS[0]}`;
    }
    let d = t.findChildByName("itemGrid");
    for (let c of prizeLevelContainer.prizes) this.createPrizeItem(c, d);
  }
  createPrizeItem(prizeContainer, itemGridWindow) {
    if (prizeContainer == null || itemGridWindow == null || itemGridWindow.disposed || this._gridItemLayout == null)
      return;
    let r = this.catalog?.windowManager.buildFromXML(this._gridItemLayout);
    if (r == null) return;
    let childByName = r.findChildByName("clubLevelIcon");
    if (childByName != null) {
      childByName.visible = false;
    }
    prizeContainer.view = r;
    prizeContainer.grid = this;
    prizeContainer.setIcon(this.page?.viewer.roomEngine ?? null);
    itemGridWindow.addGridItem(r);
    itemGridWindow.height = itemGridWindow.scrollableRegion.height;
    if (prizeContainer instanceof DealPrizeContainer) {
      itemGridWindow.width = itemGridWindow.scrollableRegion.width;
    }
  }
};
