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
  setFilter(typeFilter, t) {
    this._nameFilter = (t ?? "").toLowerCase();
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
    let e = this._items.filter((t) => this.passFilter(t));
    if (e.length === this._passedItems.length) {
      let t = false;
      for (let i = 0; i < e.length; i++)
        if (e[i] !== this._passedItems[i]) {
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
    if (e > -1 && this._currentPage === e && !t) return;
    if (e < 0) {
      e = 0;
    }
    this._currentPage = Math.max(0, Math.min(e, this.pageCount - 1));
    this._currentPageItems = [];
    this.clearGrid();
    let r = this._currentPage * this._itemsPerPage;
    let a = Math.min(r + this._itemsPerPage, this._passedItems.length);
    for (let i = r; i < a; i++) {
      let o = this._passedItems[i];
      let window = o?.window;
      if (o != null && window != null) {
        this._grid?.addGridItem(window);
        this._currentPageItems.push(o);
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
        let r = this._pages.getListItemAt(i);
        r?.removeEventListener(WindowMouseEvent.CLICK, this.onPageEventProc);
        r?.removeEventListener(WindowMouseEvent.OVER, this.onPageEventProc);
        r?.removeEventListener(WindowMouseEvent.OUT, this.onPageEventProc);
      }
      this._pages.destroyListItems();
      for (let i = 0; i < pageCount; i++) {
        let r = this._pageTemplate.clone();
        if (r != null) {
          r.addEventListener(WindowMouseEvent.CLICK, this.onPageEventProc);
          r.addEventListener(WindowMouseEvent.OVER, this.onPageEventProc);
          r.addEventListener(WindowMouseEvent.OUT, this.onPageEventProc);
          r.id = i;
          r.name = `page_${i}`;
          this._pages.addListItem(r);
        }
      }
    }
    for (let i = 0; i < pageCount; i++) {
      let childByTag = this._pages.getListItemAt(i)?.findChildByTag("PAGE");
      if (childByTag != null) {
        childByTag.caption = i.toString();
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
    let window = t.window;
    let a = window?.id ?? 0;
    let childByTag = window?.findChildByTag("PAGE");
    switch (t.type) {
      case WindowMouseEvent.CLICK:
        this.changeToPage(a);
        this.updatePaging();
        break;
      case WindowMouseEvent.OVER:
        if (childByTag != null) {
          childByTag.textColor = 16711680;
        }
        break;
      case WindowMouseEvent.OUT:
        if (childByTag != null && a !== this._currentPage) {
          childByTag.textColor = 0;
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
