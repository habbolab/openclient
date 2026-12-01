var CollectiblesGridView = class {
  constructor(e, t, r) {
    this._view = e;
    this._grid = t;
    this._pages = r;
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
  setFilter(e, t) {
    this._nameFilter = (t ?? "").toLowerCase();
    this._typeFilter = e;
    this.update();
  }
  itemWasUpdated(e) {
    if (this.passFilter(e)) {
      this.update();
    }
  }
  getFirstThumb() {
    return (this._grid?.numGridItems ?? 0) === 0 ? null : this._grid?.getGridItemAt(0);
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
    if (e > -1 && this._currentPage === e && !t) return;
    if (e < 0) {
      e = 0;
    }
    this._currentPage = Math.max(0, Math.min(e, this.pageCount - 1));
    this._currentPageItems = [];
    this.clearGrid();
    let r = this._currentPage * this._itemsPerPage;
    let a = Math.min(r + this._itemsPerPage, this._passedItems.length);
    for (let s = r; s < a; s++) {
      let o = this._passedItems[s];
      let d = o?.window;
      if (o != null && d != null) {
        this._grid?.addGridItem(d);
        this._currentPageItems.push(o);
      }
    }
  }
  updatePaging() {
    if (this._pages == null || this._pageTemplate == null) return;
    let e = this.pageCount;
    this._pages.visible = e > 1;
    this._currentPage = Math.max(0, Math.min(this._currentPage, e - 1));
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
        if (r != null) {
          r.addEventListener(WindowMouseEvent.CLICK, this.onPageEventProc);
          r.addEventListener(WindowMouseEvent.OVER, this.onPageEventProc);
          r.addEventListener(WindowMouseEvent.OUT, this.onPageEventProc);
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
  onPageEventProc = __name((...e) => {
    let t = e[0];
    let r = t.window;
    let a = r?.id ?? 0;
    let s = r?.findChildByTag("PAGE");
    switch (t.type) {
      case WindowMouseEvent.CLICK:
        this.changeToPage(a);
        this.updatePaging();
        break;
      case WindowMouseEvent.OVER:
        if (s != null) {
          s.textColor = 16711680;
        }
        break;
      case WindowMouseEvent.OUT:
        if (s != null && a !== this._currentPage) {
          s.textColor = 0;
        }
        break;
    }
  }, "onPageEventProc");
  passFilter(e) {
    return !(
      e?.name == null ||
      (this._nameFilter.length > 0 && !e.name.toLowerCase().includes(this._nameFilter)) ||
      (this._typeFilter !== -1 && e.renderableItem.productTypeId !== this._typeFilter)
    );
  }
};
