var furniSortOptions = [
  ["classic", "Default order"],
  ["newest", "Newest"],
  ["oldest", "Oldest"],
  ["most_owned", "Most owned"],
  ["least_owned", "Least owned"],
  ["name_az", "Name A\u2013Z"],
  ["name_za", "Name Z\u2013A"],
];
var FurniGrid = class FurniGrid {
  constructor(grid, pages) {
    this._grid = grid;
    this._pages = pages;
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
  _rbca498831edd3c = "";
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
  setFilter(mainFilter, typeFilter, showingRentedItems, mergeRentedItems, s, showingNfts, furniSortOrder = "classic") {
    this._mainFilter = mainFilter;
    this._typeFilter = typeFilter;
    this._showingRentedItems = showingRentedItems;
    this._mergeRentedItems = mergeRentedItems;
    this._showingNfts = showingNfts;
    this._furniSortOrder = furniSortOrder;
    this._rb6b68b9b05d803(s);
    this._wiredTradeRequirements = null;
    this.update();
  }
  setFilterByWired(mainFilter, typeFilter, r, wiredTradeRequirements) {
    this._mainFilter = mainFilter;
    this._typeFilter = typeFilter;
    this._showingRentedItems = false;
    this._mergeRentedItems = true;
    this._showingNfts = false;
    this._furniSortOrder = "classic";
    this._rb6b68b9b05d803(r);
    this._wiredTradeRequirements = wiredTradeRequirements;
    this.update();
  }
  _rb6b68b9b05d803(e) {
    this._filter = e.toLowerCase();
    this._rbca498831edd3c = StringUtil.toAlphaNumericLow(e, "tr");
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
  setItems(items) {
    this._items = items;
    this.update();
  }
  updateFurniExtra(e) {
    let r =
      !(!this._mergeRentedItems && this._showingRentedItems) &&
      this._furniSortOrder !== "classic" &&
      this._furniSortOrder !== "newest" &&
      this._furniSortOrder !== "oldest";
    if (this._filter === "" && !r) return false;
    let a = this._items.filter(e);
    if (a.length === 0) return false;
    let s = this._passedItems.filter((_) => !e(_));
    let o = a.filter((_) => this.passFilter(_));
    let map = new Map();
    for (let [_, u] of this._items.entries()) map.set(u, _);
    let c = this._rd8dba04ba34c94();
    let f = __name((_, u) => (c?.(_, u) ?? 0) || map.get(_) - map.get(u), "compare");
    o.sort(f);
    let l = [];
    let b = 0;
    for (let _ of o) {
      let u = b;
      let p = s.length;
      for (; u < p;) {
        let m = Math.floor((u + p) / 2);
        if (f(s[m], _) <= 0) {
          u = m + 1;
        } else {
          p = m;
        }
      }
      for (; b < u;) l.push(s[b++]);
      l.push(_);
    }
    for (; b < s.length;) l.push(s[b++]);
    return this._rdfa980bae89878(l);
  }
  update() {
    let e = this._items.filter((r) => this.passFilter(r));
    let t = this._rd8dba04ba34c94();
    if (t != null) {
      e.sort(t);
    }
    this._rdfa980bae89878(e);
  }
  _rdfa980bae89878(passedItems) {
    return passedItems.length === this._passedItems.length && passedItems.every((t, r) => t === this._passedItems[r])
      ? false
      : ((this._passedItems = passedItems), this.changeToPage(this._currentPage, true), this.updatePaging(), true);
  }
  _rd8dba04ba34c94() {
    return !this._mergeRentedItems && this._showingRentedItems
      ? FurniGrid._r717d57619d4c35
      : this._furniSortOrder === "classic"
        ? null
        : (e, t) => this.compareItems(e, t);
  }
  static _r717d57619d4c35(e, t) {
    let r = e.peek();
    let a = t.peek();
    if (r == null || a == null) return 0;
    let s = Number(a.hasRentPeriodStarted) - Number(r.hasRentPeriodStarted);
    return s !== 0 ? s : r.secondsToExpiration - a.secondsToExpiration;
  }
  compareItems(e, t) {
    let r = Number(t.hasUnseenItems) - Number(e.hasUnseenItems);
    if (r !== 0) return r;
    if (this._furniSortOrder === "newest") return t._creationIndex - e._creationIndex;
    if (this._furniSortOrder === "oldest") return e._creationIndex - t._creationIndex;
    if (this._furniSortOrder === "most_owned" && e.itemCount !== t.itemCount) return t.itemCount - e.itemCount;
    if (this._furniSortOrder === "least_owned" && e.itemCount !== t.itemCount) return e.itemCount - t.itemCount;
    let a = e.name.localeCompare(t.name, void 0, { sensitivity: "base" });
    return this._furniSortOrder === "name_za" ? -a : a;
  }
  changeToPage(e, t = false) {
    let r = Math.max(0, Math.min(e, this.pageCount - 1));
    if (this._currentPage === r && !t) return;
    this._currentPage = r;
    let a = r * this._itemsPerPage;
    let s = Math.min(a + this._itemsPerPage, this._passedItems.length);
    let o = [];
    let d = [];
    for (let i = a; i < s; i++) {
      let b = this._passedItems[i];
      let window = b.window;
      if (window != null) {
        o.push(b);
        d.push(window);
      }
    }
    let grid = this._grid;
    if (!(
      o.length === this._currentPageItems.length &&
      o.every((l, b) => l === this._currentPageItems[b]) &&
      (grid == null || (grid.numGridItems === d.length && d.every((l, b) => l === grid.getGridItemAt(b))))
    )) {
      this.clearGrid();
      for (let l of d) grid?.addGridItem(l);
      this._currentPageItems = o;
    }
  }
  updatePaging() {
    if (this._pages == null || this._pageTemplate == null) return;
    let pageCount = this.pageCount;
    this._pages.visible = pageCount > 1;
    if (this._currentPage >= pageCount) {
      this._currentPage = pageCount - 1;
    }
    this._currentPage = Math.max(this._currentPage, 0);
    if (pageCount !== this._pages.numListItems) {
      for (let i = 0; i < this._pages.numListItems; i++) {
        let r = this._pages.getListItemAt(i);
        r?.removeEventListener(WindowMouseEvent.CLICK, this.onPageEventProc);
        r?.removeEventListener(WindowMouseEvent.OVER, this.onPageEventProc);
        r?.removeEventListener(WindowMouseEvent.OUT, this.onPageEventProc);
      }
      this._pages.destroyListItems();
      for (let i = 0; i < pageCount; i++) {
        let r = this._pageTemplate.clone();
        r.id = i;
        r.name = `page_${i}`;
        r.addEventListener(WindowMouseEvent.CLICK, this.onPageEventProc);
        r.addEventListener(WindowMouseEvent.OVER, this.onPageEventProc);
        r.addEventListener(WindowMouseEvent.OUT, this.onPageEventProc);
        this._pages.addListItem(r);
      }
    }
    for (let i = 0; i < pageCount; i++) {
      let childByTag = this._pages.getListItemAt(i)?.findChildByTag("PAGE");
      if (childByTag != null) {
        childByTag.text = i.toString();
        if (i === this._currentPage) {
          childByTag.underline = true;
          childByTag.textColor = 16711680;
        } else {
          childByTag.underline = false;
          childByTag.textColor = 0;
        }
      }
    }
  }
  onPageEventProc = __name((...e) => {
    let t = e[0];
    let r = t?.window?.id ?? -1;
    let childByTag = t?.window?.findChildByTag("PAGE");
    if (!(t == null || childByTag == null || r < 0))
      switch (t.type) {
        case WindowMouseEvent.CLICK:
          this.changeToPage(r);
          this.updatePaging();
          break;
        case WindowMouseEvent.OVER:
          childByTag.textColor = 16711680;
          break;
        case WindowMouseEvent.OUT:
          if (r !== this._currentPage) {
            childByTag.textColor = 0;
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
      let r56a2bcad0104c3 = e._r56a2bcad0104c3;
      let r = StringUtil.toAlphaNumericLow(e.name, r56a2bcad0104c3);
      let a = r56a2bcad0104c3 === "tr" ? this._rbca498831edd3c : this._filter;
      let s = e.description.toLowerCase();
      let o = e.stuffData.chestName.toLowerCase();
      if (
        !r.includes(a) &&
        !s.includes(this._filter) &&
        !o.includes(this._filter) &&
        !e.furniData?._r7a595823f57f08?.toLowerCase().includes(this._filter)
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
