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
    let e = this.catalog?.assets.getAssetByName("gridItem");
    let t = this.catalog?.assets.getAssetByName("recyclerPrizesWidgetLevelItem");
    this._gridItemLayout = e?.content ?? null;
    this._levelItemLayout = t?.content ?? null;
    let r = this.recycler?.getPrizeTable(this.onPrizesReceived);
    if (r != null) {
      this.onPrizesReceived(r);
    }
    return true;
  }
  select(e, t) {
    if (e == null) return;
    this._selectedGridItem?.deactivate();
    this._selectedGridItem = e;
    e.activate();
    let r = this.window?.findChildByName("productView");
    let a = e;
    this.viewProduct(this.page?.viewer.roomEngine ?? null, r, a.productItemType, a.productItemTypeId, a.title, "");
  }
  startDragAndDrop(e) {
    return false;
  }
  viewProduct(e, t, r, a, s, o) {
    let c = t?.findChildByName("product_viewer")?.widget;
    if (c != null) {
      c.productInfo = new RecycleRewardDisplayWrapper(r, a);
    }
    let f = t?.findChildByName("ctlg_product_name");
    let l = t?.findChildByName("ctlg_description");
    if (f != null) {
      f.caption = s;
    }
    if (l != null) {
      l.caption = o || "";
    }
  }
  get recycler() {
    return this.catalog?.getRecycler() ?? null;
  }
  get catalog() {
    return this.page?.viewer.catalog ?? null;
  }
  onPrizesReceived = __name((e) => {
    if (e != null) {
      this._prizes = e;
      this.populateItemGrid();
      if ((this._prizes[0]?.prizes.length ?? 0) > 0) {
        this.select(this._prizes[0].prizes[0], false);
      }
    }
  }, "onPrizesReceived");
  populateItemGrid() {
    for (let e of this._prizes ?? []) this.createLevelItem(e);
  }
  createLevelItem(e) {
    if (this._itemList == null || this._levelItemLayout == null) return;
    let t = this.catalog?.windowManager.buildFromXML(this._levelItemLayout);
    if (t == null) return;
    this._itemList.addListItem(t);
    let r = t.findChildByName("level_title");
    if (r != null) {
      r.caption = this.catalog?.localization?.getLocalization(`recycler.prizes.category.${e.prizeLevelId}`) ?? "";
    }
    let a = t.findChildByName("level_chances");
    if (a != null) {
      if (e.prizeLevelId === 1) {
        a.visible = false;
      } else {
        a.visible = true;
        a.caption =
          this.catalog?.localization?.getLocalizationWithParams(
            "recycler.prizes.odds",
            "",
            "odds",
            `1:${e.probabilityDenominator}`,
          ) ?? "";
      }
    }
    let s = t.findChildByName("level_splitter");
    if (s != null) {
      s.visible = e.prizeLevelId > 1;
    }
    let o = t.findChildByName("star_icon");
    if (o != null) {
      o.assetUri = `star_small_${RecyclerPrizesCatalogWidget.STAR_LEVELS[e.prizeLevelId - 1] ?? RecyclerPrizesCatalogWidget.STAR_LEVELS[0]}`;
    }
    let d = t.findChildByName("itemGrid");
    for (let c of e.prizes) this.createPrizeItem(c, d);
  }
  createPrizeItem(e, t) {
    if (e == null || t == null || t.disposed || this._gridItemLayout == null) return;
    let r = this.catalog?.windowManager.buildFromXML(this._gridItemLayout);
    if (r == null) return;
    let a = r.findChildByName("clubLevelIcon");
    if (a != null) {
      a.visible = false;
    }
    e.view = r;
    e.grid = this;
    e.setIcon(this.page?.viewer.roomEngine ?? null);
    t.addGridItem(r);
    t.height = t.scrollableRegion.height;
    if (e instanceof DealPrizeContainer) {
      t.width = t.scrollableRegion.width;
    }
  }
};
