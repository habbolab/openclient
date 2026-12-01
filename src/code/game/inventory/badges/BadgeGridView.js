var BadgeGridView = class BadgeGridView {
  constructor(e, t, r) {
    this._view = e;
    this._grid = t;
    this._pages = r;
    if (this._grid != null) {
      this._grid.shouldRebuildGridOnResize = false;
    }
    if (this._pages != null) {
      this._pageTemplate = this._pages.removeListItemAt(0);
    }
  }
  static {
    __name(this, "BadgeGridView");
  }
  static FILTER_ALL = 0;
  static FILTER_NORMAL_BADGES = 1;
  static FILTER_ACHIEVEMENTS = 2;
  static RARITY_FILTER_ALL = -1;
  static RARITY_FILTER_COMMON = -2;
  static ACHIEVEMENT_PREFIX = "ACH_";
  _itemsPerPage = 200;
  _pageEventProcListener = __name((e) => this.onPageEventProc(e), "_pageEventProcListener");
  _items = [];
  _passedItems = [];
  _pageTemplate = null;
  _currentPage = -1;
  _currentPageItems = [];
  _filter = "";
  _badgeTypeFilter = BadgeGridView.FILTER_ALL;
  _badgeRarityFilter = BadgeGridView.RARITY_FILTER_ALL;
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
    this._items = [];
    this._passedItems = [];
    this._currentPageItems = [];
  }
  clearGrid() {
    if (this._grid != null) {
      this._grid.removeGridItems();
      this._grid.destroyGridItems();
    }
  }
  setFilter(e, t, r) {
    this._badgeTypeFilter = e;
    this._badgeRarityFilter = t;
    this._filter = r == null ? "" : r.toLowerCase();
    this.update();
  }
  itemWasUpdated(e) {
    if (this.passFilter(e)) {
      this.update();
    }
  }
  getFirstThumb() {
    return this._grid == null || this._grid.numGridItems === 0 ? null : this._grid.getGridItemAt(0);
  }
  setItems(e) {
    this._items = e;
    this.update();
  }
  update() {
    let e = this._items.filter((t) => this.passFilter(t));
    if (e.length === this._passedItems.length) {
      let t = false;
      for (let r = 0; r < e.length; r++)
        if (e[r] !== this._passedItems[r]) {
          t = true;
          break;
        }
      if (!t) return;
    }
    this._passedItems = e;
    this.changeToPage(this._currentPage, true);
    this.updatePaging();
  }
  changeToPage(e, t = false) {
    if (
      (e > -1 && this._currentPage === e && !t) ||
      (e <= -1 && (e = 0),
      (this._currentPage = Math.max(0, Math.min(e, this.pageCount - 1))),
      (this._currentPageItems = []),
      this.clearGrid(),
      this._grid == null)
    )
      return;
    let r = this._currentPage * this._itemsPerPage;
    let a = Math.min(r + this._itemsPerPage, this._passedItems.length);
    for (let s = r; s < a; s++) {
      let o = this._passedItems[s];
      let d = o?.window;
      if (o != null && d != null) {
        this._grid.addGridItem(d);
        this._currentPageItems.push(o);
      }
    }
  }
  updatePaging() {
    if (this._pages == null) return;
    let e = this.pageCount;
    this._pages.visible = e > 1;
    this._currentPage = Math.max(0, Math.min(this._currentPage, e - 1));
    if (e !== this._pages.numListItems) {
      for (let t = 0; t < this._pages.numListItems; t++) {
        let r = this._pages.getListItemAt(t);
        if (r != null) {
          r.removeEventListener(WindowMouseEvent.CLICK, this._pageEventProcListener);
          r.removeEventListener(WindowMouseEvent.OVER, this._pageEventProcListener);
          r.removeEventListener(WindowMouseEvent.OUT, this._pageEventProcListener);
        }
      }
      this._pages.destroyListItems();
      for (let t = 0; t < e; t++) {
        let r = this._pageTemplate?.clone();
        if (r != null) {
          r.addEventListener(WindowMouseEvent.CLICK, this._pageEventProcListener);
          r.addEventListener(WindowMouseEvent.OVER, this._pageEventProcListener);
          r.addEventListener(WindowMouseEvent.OUT, this._pageEventProcListener);
          r.id = t;
          r.name = `page_${t}`;
          this._pages.addListItem(r);
        }
      }
    }
    for (let t = 0; t < e; t++) {
      let a = this._pages.getListItemAt(t)?.findChildByTag("PAGE");
      if (a != null) {
        a.caption = t.toString();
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
  onPageEventProc(e) {
    let t = e.window?.id ?? 0;
    let r = e.target?.findChildByTag("PAGE");
    if (r != null)
      switch (e.type) {
        case WindowMouseEvent.CLICK:
          this.changeToPage(t);
          this.updatePaging();
          break;
        case WindowMouseEvent.OVER:
          r.textColor = 16711680;
          break;
        case WindowMouseEvent.OUT:
          if (t !== this._currentPage) {
            r.textColor = 0;
          }
          break;
      }
  }
  passFilter(e) {
    if (e == null || e.badgeName == null || e.badgeDescription == null) return false;
    let t = e.badgeId != null && e.badgeId.indexOf(BadgeGridView.ACHIEVEMENT_PREFIX) === 0;
    if (
      (this._badgeTypeFilter === BadgeGridView.FILTER_NORMAL_BADGES && t) ||
      (this._badgeTypeFilter === BadgeGridView.FILTER_ACHIEVEMENTS && !t)
    )
      return false;
    if (this._badgeRarityFilter === BadgeGridView.RARITY_FILTER_COMMON) {
      if (this._view?.isStandaloneBadgeRarity(e.badgeRarityId)) return false;
    } else if (
      this._badgeRarityFilter !== BadgeGridView.RARITY_FILTER_ALL &&
      e.badgeRarityId !== this._badgeRarityFilter
    )
      return false;
    if (this._filter.length > 0) {
      let r = e.badgeName.toLowerCase();
      let a = e.badgeDescription.toLowerCase();
      if (!r.includes(this._filter) && !a.includes(this._filter)) return false;
    }
    return true;
  }
};
