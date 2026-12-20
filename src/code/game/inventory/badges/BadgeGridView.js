var BadgeGridView = class BadgeGridView {
  constructor(view, grid, pages) {
    this._view = view;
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
    __name(this, "BadgeGridView");
  }
  static FILTER_ALL = 0;
  static FILTER_NORMAL_BADGES = 1;
  static FILTER_ACHIEVEMENTS = 2;
  static RARITY_FILTER_ALL = -1;
  static RARITY_FILTER_COMMON = -2;
  static ACHIEVEMENT_PREFIX = "ACH_";
  _itemsPerPage = 200;
  _pageEventProcListener = __name((event) => this.onPageEventProc(event), "_pageEventProcListener");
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
  setFilter(badgeTypeFilter, badgeRarityFilter, filterText) {
    this._badgeTypeFilter = badgeTypeFilter;
    this._badgeRarityFilter = badgeRarityFilter;
    this._filter = filterText == null ? "" : filterText.toLowerCase();
    this.update();
  }
  itemWasUpdated(badge) {
    if (this.passFilter(badge)) {
      this.update();
    }
  }
  getFirstThumb() {
    return this._grid == null || this._grid.numGridItems === 0 ? null : this._grid.getGridItemAt(0);
  }
  setItems(items) {
    this._items = items;
    this.update();
  }
  update() {
    let passedItems = this._items.filter((badge) => this.passFilter(badge));
    if (passedItems.length === this._passedItems.length) {
      let changed = false;
      for (let i = 0; i < passedItems.length; i++)
        if (passedItems[i] !== this._passedItems[i]) {
          changed = true;
          break;
        }
      if (!changed) return;
    }
    this._passedItems = passedItems;
    this.changeToPage(this._currentPage, true);
    this.updatePaging();
  }
  changeToPage(page, force = false) {
    if (
      (page > -1 && this._currentPage === page && !force) ||
      (page <= -1 && (page = 0),
      (this._currentPage = Math.max(0, Math.min(page, this.pageCount - 1))),
      (this._currentPageItems = []),
      this.clearGrid(),
      this._grid == null)
    )
      return;
    let startIndex = this._currentPage * this._itemsPerPage;
    let endIndex = Math.min(startIndex + this._itemsPerPage, this._passedItems.length);
    for (let i = startIndex; i < endIndex; i++) {
      let badge = this._passedItems[i];
      let window = badge?.window;
      if (badge != null && window != null) {
        this._grid.addGridItem(window);
        this._currentPageItems.push(badge);
      }
    }
  }
  updatePaging() {
    if (this._pages == null) return;
    let pageCount = this.pageCount;
    this._pages.visible = pageCount > 1;
    this._currentPage = Math.max(0, Math.min(this._currentPage, pageCount - 1));
    if (pageCount !== this._pages.numListItems) {
      for (let i = 0; i < this._pages.numListItems; i++) {
        let pageItem = this._pages.getListItemAt(i);
        if (pageItem != null) {
          pageItem.removeEventListener(WindowMouseEvent.CLICK, this._pageEventProcListener);
          pageItem.removeEventListener(WindowMouseEvent.OVER, this._pageEventProcListener);
          pageItem.removeEventListener(WindowMouseEvent.OUT, this._pageEventProcListener);
        }
      }
      this._pages.destroyListItems();
      for (let i = 0; i < pageCount; i++) {
        let pageItem = this._pageTemplate?.clone();
        if (pageItem != null) {
          pageItem.addEventListener(WindowMouseEvent.CLICK, this._pageEventProcListener);
          pageItem.addEventListener(WindowMouseEvent.OVER, this._pageEventProcListener);
          pageItem.addEventListener(WindowMouseEvent.OUT, this._pageEventProcListener);
          pageItem.id = i;
          pageItem.name = `page_${i}`;
          this._pages.addListItem(pageItem);
        }
      }
    }
    for (let i = 0; i < pageCount; i++) {
      let page = this._pages.getListItemAt(i)?.findChildByTag("PAGE");
      if (page != null) {
        page.caption = i.toString();
        if (i === this._currentPage) {
          page.underline = true;
          page.textColor = 16711680;
        } else {
          page.underline = false;
          page.textColor = 0;
        }
      }
    }
  }
  onPageEventProc(windowMouseEvent) {
    let pageId = windowMouseEvent.window?.id ?? 0;
    let page = windowMouseEvent.target?.findChildByTag("PAGE");
    if (page != null)
      switch (windowMouseEvent.type) {
        case WindowMouseEvent.CLICK:
          this.changeToPage(pageId);
          this.updatePaging();
          break;
        case WindowMouseEvent.OVER:
          page.textColor = 16711680;
          break;
        case WindowMouseEvent.OUT:
          if (pageId !== this._currentPage) {
            page.textColor = 0;
          }
          break;
      }
  }
  passFilter(badge) {
    if (badge == null || badge.badgeName == null || badge.badgeDescription == null) return false;
    let isAchievement = badge.badgeId != null && badge.badgeId.indexOf(BadgeGridView.ACHIEVEMENT_PREFIX) === 0;
    if (
      (this._badgeTypeFilter === BadgeGridView.FILTER_NORMAL_BADGES && isAchievement) ||
      (this._badgeTypeFilter === BadgeGridView.FILTER_ACHIEVEMENTS && !isAchievement)
    )
      return false;
    if (this._badgeRarityFilter === BadgeGridView.RARITY_FILTER_COMMON) {
      if (this._view?.isStandaloneBadgeRarity(badge.badgeRarityId)) return false;
    } else if (
      this._badgeRarityFilter !== BadgeGridView.RARITY_FILTER_ALL &&
      badge.badgeRarityId !== this._badgeRarityFilter
    )
      return false;
    if (this._filter.length > 0) {
      let name = badge.badgeName.toLowerCase();
      let description = badge.badgeDescription.toLowerCase();
      if (!name.includes(this._filter) && !description.includes(this._filter)) return false;
    }
    return true;
  }
};
