var furniSortOptions = [
  ["classic", "Default order"],
  ["newest", "Newest"],
  ["oldest", "Oldest"],
  ["most_owned", "Most owned"],
  ["least_owned", "Least owned"],
  ["name_az", "Name A\u2013Z"],
  ["name_za", "Name Z\u2013A"],
];
var FurniGrid = class {
  constructor(e, t) {
    this._grid = e;
    this._pages = t;
    if (this._grid != null) {
      this._grid.shouldRebuildGridOnResize = false;
    }
    if (this._pages != null) {
      this._pageTemplate = this._pages.removeListItemAt(0);
    }
  }
  static {
    __name(this, "FurniGrid");
  }
  _items = [];
  _passedItems = [];
  _pageTemplate = null;
  _itemsPerPage = 200;
  _currentPage = -1;
  _currentPageItems = [];
  _filter = "";
  _furniSortOrder = "classic";
  _showingRentedItems = false;
  _mergeRentedItems = false;
  _showingNfts = true;
  _mainFilter = InventoryFilterTypeHelper.MAIN_ALL;
  _typeFilter = InventoryFilterTypeHelper.FILTER_TYPE_ANY;
  _wiredTradeRequirements = null;
  get visibleCount() {
    return this._grid?.numGridItems ?? 0;
  }
  get currentPageItems() {
    return this._currentPageItems;
  }
  get pageCount() {
    return Math.floor(this._passedItems.length / this._itemsPerPage) + 1;
  }
  dispose() {
    this._grid = null;
    this._pages = null;
    this._pageTemplate = null;
    this._items = [];
    this._passedItems = [];
    this._currentPageItems = [];
  }
  clearGrid() {
    this._grid?.removeGridItems();
    this._grid?.destroyGridItems();
  }
  setFilter(e, t, r, a, s, o, d = "classic") {
    this._mainFilter = e;
    this._typeFilter = t;
    this._showingRentedItems = r;
    this._mergeRentedItems = a;
    this._showingNfts = o;
    this._furniSortOrder = d;
    this._filter = s.toLowerCase();
    this._wiredTradeRequirements = null;
    this.update();
  }
  setFilterByWired(e, t, r, a) {
    this._mainFilter = e;
    this._typeFilter = t;
    this._showingRentedItems = false;
    this._mergeRentedItems = true;
    this._showingNfts = false;
    this._furniSortOrder = "classic";
    this._filter = r.toLowerCase();
    this._wiredTradeRequirements = a;
    this.update();
  }
  itemWasUpdated(e) {
    if (this.passFilter(e) || this._passedItems.includes(e)) {
      this.update();
    }
  }
  itemsWereUpdated(e) {
    if (e.some((t) => this.passFilter(t) || this._passedItems.includes(t))) {
      this.update();
    }
  }
  getFirstThumb() {
    return this._grid?.getGridItemAt(0);
  }
  setItems(e) {
    this._items = e;
    this.update();
  }
  update() {
    let e = this._items.filter((t) => this.passFilter(t));
    if (!this._mergeRentedItems && this._showingRentedItems) {
      e = e.sort((t, r) => {
        let a = t.peek();
        let s = r.peek();
        if (a == null || s == null) return 0;
        let o = Number(s.hasRentPeriodStarted) - Number(a.hasRentPeriodStarted);
        return o !== 0 ? o : a.secondsToExpiration - s.secondsToExpiration;
      });
    } else {
      if (this._furniSortOrder !== "classic") {
        e.sort((t, r) => this.compareItems(t, r));
      }
    }
    !(e.length === this._passedItems.length && e.every((t, r) => t === this._passedItems[r])) &&
      ((this._passedItems = e), this.changeToPage(this._currentPage, true), this.updatePaging());
  }
  compareItems(e, t) {
    let r = Number(t.hasUnseenItems) - Number(e.hasUnseenItems);
    if (r !== 0) return r;
    let a = e.name.localeCompare(t.name, void 0, { sensitivity: "base" });
    switch (this._furniSortOrder) {
      case "newest":
        return t._creationIndex - e._creationIndex;
      case "oldest":
        return e._creationIndex - t._creationIndex;
      case "most_owned":
        return t.itemCount - e.itemCount || a;
      case "least_owned":
        return e.itemCount - t.itemCount || a;
      case "name_za":
        return -a;
      default:
        return a;
    }
  }
  changeToPage(e, t = false) {
    if (e > -1 && this._currentPage === e && !t) return;
    this._currentPage = e > -1 ? e : 0;
    if (this._currentPage >= this.pageCount) {
      this._currentPage = this.pageCount - 1;
    }
    this._currentPage = Math.max(this._currentPage, 0);
    this._currentPageItems = [];
    this.clearGrid();
    let r = this._currentPage * this._itemsPerPage;
    let a = Math.min(r + this._itemsPerPage, this._passedItems.length);
    for (let s = r; s < a; s++) {
      let o = this._passedItems[s];
      let d = o.window;
      if (d != null) {
        this._grid?.addGridItem(d);
        this._currentPageItems.push(o);
      }
    }
  }
  updatePaging() {
    if (this._pages == null || this._pageTemplate == null) return;
    let e = this.pageCount;
    this._pages.visible = e > 1;
    if (this._currentPage >= e) {
      this._currentPage = e - 1;
    }
    this._currentPage = Math.max(this._currentPage, 0);
    if (e !== this._pages.numListItems) {
      for (let t = 0; t < this._pages.numListItems; t++) {
        let r = this._pages.getListItemAt(t);
        r?.removeEventListener(WindowMouseEvent.CLICK, this.onPageEventProc);
        r?.removeEventListener(WindowMouseEvent.OVER, this.onPageEventProc);
        r?.removeEventListener(WindowMouseEvent.OUT, this.onPageEventProc);
      }
      this._pages.destroyListItems();
      for (let t = 0; t < e; t++) {
        let r = this._pageTemplate.clone();
        r.id = t;
        r.name = `page_${t}`;
        r.addEventListener(WindowMouseEvent.CLICK, this.onPageEventProc);
        r.addEventListener(WindowMouseEvent.OVER, this.onPageEventProc);
        r.addEventListener(WindowMouseEvent.OUT, this.onPageEventProc);
        this._pages.addListItem(r);
      }
    }
    for (let t = 0; t < e; t++) {
      let a = this._pages.getListItemAt(t)?.findChildByTag("PAGE");
      if (a != null) {
        a.text = t.toString();
        if (t === this._currentPage) {
          a.underline = true;
          a.textColor = 16711680;
        } else {
          a.underline = false;
          a.textColor = 0;
        }
      }
    }
  }
  onPageEventProc = __name((...e) => {
    let t = e[0];
    let r = t?.window?.id ?? -1;
    let a = t?.window?.findChildByTag("PAGE");
    if (!(t == null || a == null || r < 0))
      switch (t.type) {
        case WindowMouseEvent.CLICK:
          this.changeToPage(r);
          this.updatePaging();
          break;
        case WindowMouseEvent.OVER:
          a.textColor = 16711680;
          break;
        case WindowMouseEvent.OUT:
          if (r !== this._currentPage) {
            a.textColor = 0;
          }
          break;
      }
  }, "onPageEventProc");
  passFilter(e) {
    if (
      !this.passMainFilter(e) ||
      !this.passTypeFilter(e) ||
      (!this._mergeRentedItems && this._showingRentedItems !== e.isRented) ||
      (!this._showingNfts && e.isNft())
    )
      return false;
    if (this._filter.length > 0) {
      let t = e.name.toLowerCase();
      let r = e.description.toLowerCase();
      let a = e.stuffData.chestName.toLowerCase();
      if (
        t.indexOf(this._filter) === -1 &&
        r.indexOf(this._filter) === -1 &&
        (a.length === 0 || a.indexOf(this._filter) === -1)
      )
        return false;
    }
    return !(this._wiredTradeRequirements != null && !this._wiredTradeRequirements.canOfferFurni(e));
  }
  passMainFilter(e) {
    switch (this._mainFilter) {
      case InventoryFilterTypeHelper.MAIN_ALL:
        return true;
      case InventoryFilterTypeHelper.MAIN_FLOOR_ITEMS:
        return !e.isWallItem;
      case InventoryFilterTypeHelper.MAIN_WALL_ITEMS:
        return e.isWallItem && !InventoryFilterTypeHelper.isRoomLayout(e);
      case InventoryFilterTypeHelper.MAIN_ROOM_LAYOUT:
        return InventoryFilterTypeHelper.isRoomLayout(e);
      default:
        return true;
    }
  }
  passTypeFilter(e) {
    if (this._typeFilter === InventoryFilterTypeHelper.FILTER_TYPE_ANY) return true;
    if (this._mainFilter === InventoryFilterTypeHelper.MAIN_OTHERS)
      return InventoryFilterTypeHelper.matchesOtherFilter(e, this._typeFilter);
    if (InventoryFilterTypeHelper.isAttributeFilter(this._mainFilter))
      return InventoryFilterTypeHelper.getAttributeValue(e, this._mainFilter).trim().toLowerCase() === this._typeFilter;
    switch (this._typeFilter) {
      case InventoryFilterTypeHelper.TYPE_SITTABLE:
        return InventoryFilterTypeHelper.isSittable(e);
      case InventoryFilterTypeHelper.TYPE_LAYABLE:
        return InventoryFilterTypeHelper.isLayable(e);
      case InventoryFilterTypeHelper.TYPE_TILES_OR_RUGS:
        return InventoryFilterTypeHelper.isTilesOrRugs(e);
      case InventoryFilterTypeHelper.TYPE_LTD:
        return InventoryFilterTypeHelper.isLtd(e);
      case InventoryFilterTypeHelper.TYPE_WIRED:
        return InventoryFilterTypeHelper.isWired(e);
      case InventoryFilterTypeHelper.TYPE_CREDIT_FURNI:
        return InventoryFilterTypeHelper.isCreditFurni(e);
      case InventoryFilterTypeHelper.TYPE_CLOTHES:
        return InventoryFilterTypeHelper.isClothes(e);
      case InventoryFilterTypeHelper.TYPE_PET_FOOD:
        return InventoryFilterTypeHelper.isPetFood(e);
      case InventoryFilterTypeHelper.TYPE_COLLECTIBLES:
        return InventoryFilterTypeHelper.isCollectible(e);
      case InventoryFilterTypeHelper.TYPE_TRADABLE:
        return InventoryFilterTypeHelper.isTradable(e);
      case InventoryFilterTypeHelper.TYPE_NON_TRADABLE:
        return InventoryFilterTypeHelper.isNonTradable(e);
      case InventoryFilterTypeHelper.TYPE_RECYCLABLE:
        return InventoryFilterTypeHelper.isRecyclable(e);
      case InventoryFilterTypeHelper.TYPE_WINDOWS:
        return InventoryFilterTypeHelper.isWindow(e);
      case InventoryFilterTypeHelper.TYPE_DIMMERS:
        return InventoryFilterTypeHelper.isDimmer(e);
      case InventoryFilterTypeHelper.TYPE_STICKIES:
        return InventoryFilterTypeHelper.isStickie(e);
      case InventoryFilterTypeHelper.TYPE_PAINTINGS:
        return InventoryFilterTypeHelper.isPainting(e);
      case InventoryFilterTypeHelper.TYPE_FLOORS:
        return InventoryFilterTypeHelper.isFloor(e);
      case InventoryFilterTypeHelper.TYPE_WALLPAPERS:
        return InventoryFilterTypeHelper.isWallpaper(e);
      case InventoryFilterTypeHelper.TYPE_LANDSCAPE:
        return InventoryFilterTypeHelper.isLandscape(e);
      default:
        return true;
    }
  }
};
