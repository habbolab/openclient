var CollectiblesGridView = class {
  constructor(view, grid, pages) {
    this._view = view;
    this._grid = grid;
    this._pages = pages;
    this._view;
    if (this._grid != null) {
      this._grid.shouldRebuildGridOnResize = false;
    }
    if (this._pages != null) {
      this._pageTemplate = this._pages.removeListItemAt(0);
    }
  }
  static {
    __name(this, "CollectiblesGridView");
  }
  _items = [];
  _passedItems = [];
  _itemsPerPage = 200;
  _currentPage = -1;
  _currentPageItems = [];
  _nameFilter = "";
  _typeFilter = -1;
  _pageTemplate = null;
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
    this._view = null;
    this._grid = null;
    this._pages = null;
    this._items = [];
    this._passedItems = [];
    this._currentPageItems = [];
    this._pageTemplate = null;
  }
  clearGrid() {
    if (this._grid != null) {
      this._grid.removeGridItems();
      this._grid.destroyGridItems();
    }
  }
  setFilter(typeFilter, nameFilter) {
    this._nameFilter = (nameFilter ?? "").toLowerCase();
    this._typeFilter = typeFilter;
    this.update();
  }
  itemWasUpdated(collectibleGroupedItem) {
    if (this.passFilter(collectibleGroupedItem)) {
      this.update();
    }
  }
  getFirstThumb() {
    return (this._grid?.numGridItems ?? 0) === 0 ? null : this._grid?.getGridItemAt(0);
  }
  setItems(items) {
    this._items = items;
    this.update();
  }
  update() {
    let passedItems = this._items.filter((item) => this.passFilter(item));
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
    if (page > -1 && this._currentPage === page && !force) return;
    if (page < 0) {
      page = 0;
    }
    this._currentPage = Math.max(0, Math.min(page, this.pageCount - 1));
    this._currentPageItems = [];
    this.clearGrid();
    let start = this._currentPage * this._itemsPerPage;
    let end = Math.min(start + this._itemsPerPage, this._passedItems.length);
    for (let i = start; i < end; i++) {
      let item = this._passedItems[i];
      let window = item?.window;
      if (item != null && window != null) {
        this._grid?.addGridItem(window);
        this._currentPageItems.push(item);
      }
    }
  }
  updatePaging() {
    if (this._pages == null || this._pageTemplate == null) return;
    let pageCount = this.pageCount;
    this._pages.visible = pageCount > 1;
    this._currentPage = Math.max(0, Math.min(this._currentPage, pageCount - 1));
    if (pageCount !== this._pages.numListItems) {
      for (let i = 0; i < this._pages.numListItems; i++) {
        let pageItem = this._pages.getListItemAt(i);
        pageItem?.removeEventListener(WindowMouseEvent.CLICK, this.onPageEventProc);
        pageItem?.removeEventListener(WindowMouseEvent.OVER, this.onPageEventProc);
        pageItem?.removeEventListener(WindowMouseEvent.OUT, this.onPageEventProc);
      }
      this._pages.destroyListItems();
      for (let i = 0; i < pageCount; i++) {
        let pageItem = this._pageTemplate.clone();
        if (pageItem != null) {
          pageItem.addEventListener(WindowMouseEvent.CLICK, this.onPageEventProc);
          pageItem.addEventListener(WindowMouseEvent.OVER, this.onPageEventProc);
          pageItem.addEventListener(WindowMouseEvent.OUT, this.onPageEventProc);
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
  onPageEventProc = __name((...args) => {
    let event = args[0];
    let window = event.window;
    let pageId = window?.id ?? 0;
    let page = window?.findChildByTag("PAGE");
    switch (event.type) {
      case WindowMouseEvent.CLICK:
        this.changeToPage(pageId);
        this.updatePaging();
        break;
      case WindowMouseEvent.OVER:
        if (page != null) {
          page.textColor = 16711680;
        }
        break;
      case WindowMouseEvent.OUT:
        if (page != null && pageId !== this._currentPage) {
          page.textColor = 0;
        }
        break;
    }
  }, "onPageEventProc");
  passFilter(collectibleGroupedItem) {
    return !(
      collectibleGroupedItem?.name == null ||
      (this._nameFilter.length > 0 && !collectibleGroupedItem.name.toLowerCase().includes(this._nameFilter)) ||
      (this._typeFilter !== -1 && collectibleGroupedItem.renderableItem.productTypeId !== this._typeFilter)
    );
  }
};
