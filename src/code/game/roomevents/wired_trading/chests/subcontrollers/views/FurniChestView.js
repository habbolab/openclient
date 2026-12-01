var FurniChestView = class FurniChestView {
  constructor(e) {
    this._controller = e;
    this._container = this.roomEvents.getXmlWindow("furni_chest_contents");
    this._itemTemplate = this.itemGrid.removeGridItemAt(0);
    this.withdrawInput.restrict = "0-9";
    this.withdrawButton.addEventListener(WindowMouseEvent.CLICK, this.onWithdrawClick);
    this.viewLogsButton.addEventListener(WindowMouseEvent.CLICK, this.onViewLogsClick);
    this.searchInput.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onSearchChanged);
    this.searchInput.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN, this.onSearchMaybeEnter);
    this.searchClearButton.addEventListener(WindowMouseEvent.CLICK, this.onClearSearchClicked);
  }
  static {
    __name(this, "FurniChestView");
  }
  static GRID_OFFSET_SEARCH = 28;
  static SEARCH_MIN_ITEMS = 31;
  static ITEM_POOL_MAX_SIZE = 1e3;
  static ITEM_POOL = [];
  _disposed = false;
  _container;
  _itemTemplate;
  _viewsByItemType = new HabboMap();
  _viewByStorage = new HabboMap();
  _selectedItem = null;
  _furniChestViewItemViews = [];
  _clearingSearch = false;
  _searchParam = "";
  onClearSearchClicked = __name(() => {
    this.clearSearch();
    this.updateGrid();
  }, "onClearSearchClicked");
  onSearchMaybeEnter = __name((e) => {
    if (e.keyCode === 13 && this.searchInput.visible) {
      this._searchParam = this.searchInput.text;
      this.updateGrid();
    }
  }, "onSearchMaybeEnter");
  onSearchChanged = __name(() => {
    if (!this._clearingSearch) {
      this.searchPlaceholder.visible = this.searchInput.text.length === 0;
    }
  }, "onSearchChanged");
  onViewLogsClick = __name(() => {
    if (this._selectedItem?.peek() != null) {
      this._controller.viewLogsWithType(this._selectedItem.peek().type);
    }
  }, "onViewLogsClick");
  onWithdrawClick = __name(() => {
    let e = Number.parseInt(this.withdrawInput.text, 10);
    if (!Number.isNaN(e)) {
      if (this._selectedItem?.peek() != null) {
        this._controller.withdrawItemsWithType(this._selectedItem.peek().type, e);
      }
    }
  }, "onWithdrawClick");
  get itemTemplate() {
    return this._itemTemplate;
  }
  get roomEvents() {
    return this._controller.roomEvents;
  }
  get container() {
    return this._container;
  }
  itemsUpdated(e, t) {
    let r = new Set();
    let a = false;
    let s = [];
    for (let o of e) {
      let d = this.removeStorage(o);
      if (d != null) {
        r.add(d);
        a = true;
        if (d === this._selectedItem) {
          this.selectItemView(null);
        }
      }
    }
    for (let o of t) {
      let d = this.addStorage(o);
      if (d != null) {
        s.push(d);
      }
    }
    if (a || s.length > 0) {
      let o = [];
      for (let d of this._furniChestViewItemViews)
        if (!r.has(d)) {
          o.push(d);
        }
      for (let d of s) o.push(d);
      this._furniChestViewItemViews = o;
      this.updateGrid();
      this.maybeSelectNewItemView();
    }
    this._controller.wrapperView.updateUI();
  }
  itemsInitialize(e) {
    this.clear();
    let t = [];
    for (let r of e) {
      let a = this.addStorage(r);
      if (a != null) {
        t.push(a);
      }
    }
    this._furniChestViewItemViews = t;
    this.updateGrid();
    this.maybeSelectNewItemView();
  }
  addStorage(e) {
    let t = FurniChestView.findReusableGroupedView(e, this._viewsByItemType);
    if (t != null) {
      t.add(e);
      this._viewByStorage.add(e, t);
      return null;
    }
    let r = [e];
    let a = FurniChestView.claimView(this.itemTemplate, this, r);
    this._viewByStorage.add(e, a);
    let s = FurniChestView.itemTypeKey(e.type);
    let o = this._viewsByItemType.getValue(s);
    if (o == null) {
      o = [];
      this._viewsByItemType.add(s, o);
    }
    o.push(a);
    return a;
  }
  removeStorage(e) {
    let t = this._viewByStorage.getValue(e) ?? null;
    if (t == null) return null;
    t.remove(e);
    this._viewByStorage.remove(e);
    let r = FurniChestView.itemTypeKey(e.type);
    if (t.numItems === 0) {
      let a = this._viewsByItemType.getValue(r);
      if (a != null) {
        let s = a.indexOf(t);
        if (s !== -1) {
          a.splice(s, 1);
        }
        if (a.length === 0) {
          this._viewsByItemType.remove(r);
        }
      }
      FurniChestView.recycleView(t);
      return t;
    }
    return null;
  }
  static findReusableGroupedView(e, t) {
    let r = e.type;
    let a = e.specialType;
    let s = e.stuffData;
    let o = t.getValue(FurniChestView.itemTypeKey(r));
    if (o == null || o.length === 0 || s.uniqueSerialNumber > 0) return null;
    if (a === FurniCategory.MONSTERPLANT_SEED) {
      let d = s.rarityLevel;
      for (let c of o) {
        let f = c.chestBasedItemSample;
        if (f != null && d === f.stuffData.rarityLevel) return c;
      }
      return null;
    }
    return o[0];
  }
  static itemTypeKey(e) {
    return `${e.isWallItem ? "1" : "0"}-${e.typeId}-${e.legacyPosterId}`;
  }
  clear() {
    this.itemGrid.removeGridItems();
    for (let e of this._furniChestViewItemViews) FurniChestView.recycleView(e);
    this._furniChestViewItemViews = [];
    this._viewsByItemType = new HabboMap();
    this._viewByStorage = new HabboMap();
    this.selectItemView(null);
    this.updatePreviewUI();
  }
  updateGrid() {
    this.updateSearchbarVisibility();
    this.itemGrid.removeGridItems();
    let e = this._searchParam.length > 0 ? this._searchParam.toLowerCase().split(" ") : null;
    for (let t of this._furniChestViewItemViews) {
      if (e != null) {
        let r = this.getChestStorageName(t.peek()).toLowerCase();
        let a = true;
        for (let s of e)
          if (r.indexOf(s) === -1) {
            a = false;
            break;
          }
        if (!a) continue;
      }
      this.itemGrid.addGridItem(t.window);
    }
    this.noItemsText.visible = this.itemGrid.numGridItems === 0;
  }
  updateSearchbarVisibility() {
    if (!this.searchBorder.visible && this._furniChestViewItemViews.length >= FurniChestView.SEARCH_MIN_ITEMS) {
      this.searchBorder.visible = true;
      this.clearSearch();
      this.itemGrid.y += FurniChestView.GRID_OFFSET_SEARCH;
      this.itemGrid.height -= FurniChestView.GRID_OFFSET_SEARCH;
    } else {
      if (this.searchBorder.visible && this._furniChestViewItemViews.length < FurniChestView.SEARCH_MIN_ITEMS) {
        this.searchBorder.visible = false;
        this.clearSearch();
        this.itemGrid.y -= FurniChestView.GRID_OFFSET_SEARCH;
        this.itemGrid.height += FurniChestView.GRID_OFFSET_SEARCH;
      }
    }
  }
  clearSearch() {
    this._clearingSearch = true;
    this.searchInput.text = "";
    this.searchClearButton.visible = false;
    this.searchPlaceholder.visible = true;
    this._searchParam = "";
    this._clearingSearch = false;
  }
  selectItemView(e) {
    if (this._selectedItem != null) {
      this._selectedItem.deactivate();
      this._selectedItem = null;
    }
    if (e != null) {
      this._selectedItem = e;
      this._selectedItem.activate();
    }
    this.updatePreviewUI();
  }
  maybeSelectNewItemView() {
    if (this._selectedItem == null && this._furniChestViewItemViews.length > 0) {
      this.selectItemView(this._furniChestViewItemViews[0]);
    }
  }
  updatePreviewUI() {
    let e = this.previewWidget.widget;
    if (this._selectedItem?.peek() == null) {
      this.previewFurniName.text = "";
      e?.clearPreviewer();
      this.viewLogsButton.disable();
      this.withdrawButton.disable();
      this.placeholderPreviewImage.visible = true;
      return;
    }
    this.placeholderPreviewImage.visible = false;
    let t = this._selectedItem.peek();
    RoomEventsUtil.disableSection(this.viewLogsButton, !this._controller.canRead);
    RoomEventsUtil.disableSection(this.withdrawButton, !this._controller.canWithdraw);
    this.previewFurniName.text = this.getChestStorageName(t);
    if (e != null) {
      e.productInfo = new ChestViewItemTypeRenderableWrapper(t.type);
    }
  }
  getChestStorageName(e) {
    return FurniChestView.getChestBasedItemName(
      e,
      this._controller.localization,
      this._controller.parentController.sessionDataManager,
    );
  }
  static getChestBasedItemName(e, t, r) {
    let a = null;
    let s = e.type;
    if (s.isWallItem) {
      if (e.specialType === FurniCategory.POSTER && s.legacyPosterId !== "")
        return t.getLocalization(`poster_${s.legacyPosterId}_name`);
      a = r.getWallItemData(s.typeId);
    } else a = r.getFloorItemData(s.typeId);
    return a == null ? "(missing item name)" : a.localizedName;
  }
  updateUI() {
    this.updatePreviewUI();
  }
  static claimView(e, t, r) {
    let a;
    if (FurniChestView.ITEM_POOL.length > 0) {
      a = FurniChestView.ITEM_POOL.pop();
    } else {
      a = new FurniChestItemView(e);
    }
    a.initialize(t, r);
    return a;
  }
  static recycleView(e) {
    if (FurniChestView.ITEM_POOL.length < FurniChestView.ITEM_POOL_MAX_SIZE) {
      e.recycle();
      FurniChestView.ITEM_POOL.push(e);
    } else {
      e.dispose();
    }
  }
  dispose() {
    if (!this._disposed) {
      this._container?.dispose();
      this._container = null;
      this._itemTemplate?.dispose();
      this._itemTemplate = null;
      this._viewsByItemType = null;
      this._viewByStorage = null;
      for (let e of this._furniChestViewItemViews ?? []) FurniChestView.recycleView(e);
      this._furniChestViewItemViews = null;
      this._selectedItem = null;
      this._controller = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get itemGrid() {
    return this._container.findChildByName("grid_items");
  }
  get searchBorder() {
    return this._container.findChildByName("search_border");
  }
  get searchPlaceholder() {
    return this._container.findChildByName("search_placeholder");
  }
  get searchInput() {
    return this._container.findChildByName("search_input");
  }
  get searchClearButton() {
    return this._container.findChildByName("clear_search_button");
  }
  get noItemsText() {
    return this._container.findChildByName("no_items_text");
  }
  get previewFurniName() {
    return this._container.findChildByName("furni_name");
  }
  get previewWidget() {
    return this._container.findChildByName("preview_image");
  }
  get placeholderPreviewImage() {
    return this._container.findChildByName("placeholder_preview_image");
  }
  get withdrawInput() {
    return this._container.findChildByName("withdraw_input");
  }
  get withdrawButton() {
    return this._container.findChildByName("withdraw_btn");
  }
  get viewLogsButton() {
    return this._container.findChildByName("view_logs_by_furni_btn");
  }
};
