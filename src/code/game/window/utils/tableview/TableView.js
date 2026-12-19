var TableView = class TableView {
  constructor(e, t, r = false, a = false) {
    this._parent = t;
    this._manageRowViewsDebouncer = new DeBouncer(150, 300, () => {
      this.manageRowViews();
    });
    this._minimalResourcesMode = a;
    this._container = e.buildFromXML(e.assets.getAssetByName("table_view_xml")?.content);
    this._parent.addChild(this._container);
    this._tableTitlerow = this._container.findChildByName("table_titlerow");
    this._splitterWindow = this._container.findChildByName("splitter");
    this.tableContents.removeListItem(this._tableTitlerow);
    this.tableContents.removeListItem(this._splitterWindow);
    this._titleCellTemplate = this._tableTitlerow.removeListItemAt(0);
    this._rowTemplate = this.tableItems.removeListItemAt(1);
    this._cellTemplate = new CellTemplate(this._rowTemplate.removeListItemAt(0));
    this._container.width = this._parent.width;
    this._container.height = this._parent.height;
    this.updateTableItemsHeight();
    this.resizeHorizontally();
    this.updateEmptyText();
    if (r) {
      this._container.setParamFlag(WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_STRECH, true);
    }
    this.tableContents.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onTableContentsResized);
    this.tableItems.findChildByTag("_ITEMLIST")?.addEventListener(WindowEvent.WINDOW_EVENT_SCROLL, this.onScrolled);
  }
  static {
    __name(this, "TableView");
  }
  static SKIP_SCROLL_RESIZE = 500;
  static LAZY_CHUNKING = 30;
  static LAZY_CHUNKING_MINIMAL = 8;
  static SCROLL_BUFFER = 24;
  static SCROLL_BUFFER_MINIMAL = 2;
  static SCROLLBAR_OFFSET = 21;
  _recycledRowViews = [];
  _disposed = false;
  _initialized = false;
  _container;
  _tableTitlerow;
  _splitterWindow;
  _titleCellTemplate;
  _rowTemplate;
  _cellTemplate;
  _columns = [];
  _rowModels = [];
  _rowModelsByIdentifier = new Map();
  _canSelect = false;
  _onRowClickedCallback = null;
  _onRowSelectedCallback = null;
  _onRowHoverCallback = null;
  _onCellEditCallback = null;
  _hasTitleRow = true;
  _scrollBarVisible = false;
  _selectedRow = null;
  _hoveredRow = null;
  _ignoreListeners = false;
  _manageRowViewsDebouncer;
  _forceUpdate = false;
  _minimalResourcesMode = false;
  _resetScrollingNextUpdate = false;
  initialize(e, t = true, r = true) {
    if (!this._initialized) {
      this._canSelect = r;
      this._recycledRowViews = [];
      this._rowModels = [];
      this._rowModelsByIdentifier = new Map();
      this._hasTitleRow = t;
      if (t) {
        this.tableContents.addListItemAt(this._tableTitlerow, 0);
        this.tableContents.addListItemAt(this._splitterWindow, 1);
      } else {
        this.updateTableItemsHeight();
        this.updateEmptyText();
      }
      this.initializeColumns(e);
      this._initialized = true;
    }
  }
  setObjects(e, t = false) {
    if (!this._initialized) return;
    if (e.length === 0) {
      this.clear();
      return;
    }
    this._ignoreListeners = true;
    let r = this._rowModels.length;
    let a = false;
    let s = new Set();
    let o = [];
    for (let f of e) {
      let l = this.getRowForObject(f);
      if (l != null) {
        l.update(f);
        s.add(l);
        o.push(l);
      } else {
        o.push(null);
      }
    }
    let d = false;
    let c = false;
    for (let f of this._rowModels)
      if (!s.has(f)) {
        if (this._selectedRow === f) {
          this._selectedRow = null;
          d = true;
        }
        if (this._hoveredRow === f) {
          this._hoveredRow = null;
          c = true;
        }
        if (f.view != null) {
          this.recycleRowView(f.view);
          f.view = null;
          this._forceUpdate = true;
        }
        a = true;
        f.dispose();
      }
    this._rowModelsByIdentifier = new Map();
    for (let f = 0; f < e.length; f += 1) {
      let l = e[f];
      let b = o[f];
      if (b == null) {
        b = new TableRowModel(l, f);
        o[f] = b;
        a = true;
      }
      this._rowModelsByIdentifier.set(l.identifier, b);
      if (b.i !== f) {
        a = true;
      }
    }
    this._rowModels = o.filter((f) => f != null);
    this._ignoreListeners = false;
    this._resetScrollingNextUpdate = this._resetScrollingNextUpdate || t;
    if (a) {
      if (this._hoveredRow != null && this._rowModels[this._hoveredRow.i] !== this._hoveredRow) {
        this.onHover(null);
      }
      for (let f = 0; f < this._rowModels.length; f += 1) this._rowModels[f].index = f;
    }
    if (a || this._resetScrollingNextUpdate) {
      this.manageRowViewsWithDebounce();
    }
    if (r !== this._rowModels.length) {
      this.itemListAmountChanged();
    }
    if (d) {
      this._onRowSelectedCallback?.(null);
    }
    if (c) {
      this._onRowHoverCallback?.(null);
    }
  }
  updateObject(e) {
    this.getRowForObject(e)?.update(e);
  }
  manageRowViewsWithDebounce() {
    if (this.manageRowViews(true)) {
      this._manageRowViewsDebouncer?.trigger();
    }
  }
  scrollToTop() {
    this.tableItems.scrollV = 0;
  }
  clear() {
    if (!this._initialized) return;
    this._ignoreListeners = true;
    let e = this.tableItems.getListItemAt(0);
    let t = this.tableItems.getListItemAt(this.tableItems.numListItems - 1);
    this.tableItems.removeListItems();
    if (e != null) {
      e.height = 0;
      this.tableItems.addListItem(e);
    }
    if (t != null) {
      t.height = 0;
      this.tableItems.addListItem(t);
    }
    this._ignoreListeners = false;
    for (let r of this._rowModels) {
      if (r.view != null) {
        this.recycleRowView(r.view);
        r.view = null;
      }
      r.dispose();
    }
    this._rowModels = [];
    this._rowModelsByIdentifier.clear();
    if (this._selectedRow != null) {
      this._selectedRow = null;
      this._onRowSelectedCallback?.(null);
    }
    if (this._hoveredRow != null) {
      this._hoveredRow = null;
      this._onRowHoverCallback?.(null);
    }
    this.itemListAmountChanged();
  }
  resetScrollingNextUpdate() {
    this._resetScrollingNextUpdate = true;
  }
  resizeHorizontally() {
    if (this._parent != null) {
      this._container.width = this._parent.width;
      this._tableTitlerow.width = this.rowWidth;
      this._splitterWindow.width = this.rowWidth;
      for (let e = 0; e < this._tableTitlerow.numListItems; e += 1) {
        let t = this._tableTitlerow.getListItemAt(e);
        if (t != null) {
          t.width = this.getCellWidth(this._columns[e].id);
        }
      }
      for (let e of this._rowModels) e.view?.updateWidth();
    }
  }
  getColumnById(e) {
    for (let t of this._columns) if (t.id === e) return t;
    return null;
  }
  getIndexOfObject(e) {
    return e == null ? -1 : (this.getRowForObject(e)?.i ?? -1);
  }
  getObjectByIndex(e) {
    return e < 0 || e >= this._rowModels.length ? null : (this._rowModels[e]?.object ?? null);
  }
  trySelect(e, t = false) {
    if (t) {
      this._onRowClickedCallback?.(e);
    }
    if (!this._canSelect || (this._selectedRow != null && e != null && this._selectedRow.object === e)) return;
    let r = false;
    if (this._selectedRow != null) {
      this._selectedRow.selected = false;
      this._selectedRow = null;
      r = true;
    }
    if (e != null) {
      let a = this.getRowForObject(e);
      if (a != null) {
        a.selected = true;
        this._selectedRow = a;
        r = true;
      }
    }
    if (r) {
      this._onRowSelectedCallback?.(this._selectedRow?.object ?? null);
    }
  }
  onHover(e) {
    if (this._hoveredRow != null && e != null && this._hoveredRow.object === e) return;
    let t = false;
    if (this._hoveredRow != null) {
      this._hoveredRow.hovered = false;
      this._hoveredRow = null;
      t = true;
    }
    if (e != null) {
      let r = this.getRowForObject(e);
      if (r != null) {
        r.hovered = true;
        this._hoveredRow = r;
        t = true;
      }
    }
    if (t) {
      this._onRowHoverCallback?.(this._hoveredRow?.object ?? null);
    }
  }
  getGlobalRowRectangle(e) {
    let t = this.getRowForObject(e);
    if (t?.view == null) return null;
    let r = new FlashRectangle();
    t.view.container.getGlobalRectangle(r);
    return r;
  }
  get selected() {
    return this._selectedRow?.object ?? null;
  }
  get size() {
    return this._rowModels.length;
  }
  onEnterNewCellValue(e, t, r) {
    this._onCellEditCallback?.(t, r, e);
  }
  get rowWidth() {
    return this.tableContents.width - (this._scrollBarVisible ? TableView.SCROLLBAR_OFFSET : 0);
  }
  getCellWidth(e) {
    return this.rowWidth * (this.getColumnById(e)?.widthFactor ?? 0);
  }
  get columns() {
    return this._columns;
  }
  get rowTemplate() {
    return this._rowTemplate;
  }
  get cellTemplate() {
    return this._cellTemplate;
  }
  set onRowSelectedCallback(e) {
    this._onRowSelectedCallback = e;
  }
  set onRowClickedCallback(e) {
    this._onRowClickedCallback = e;
  }
  set onRowHoveredCallback(e) {
    this._onRowHoverCallback = e;
  }
  set onCellEditCallback(e) {
    this._onCellEditCallback = e;
  }
  get rowCount() {
    return this._rowModels.length;
  }
  dispose() {
    if (!this._disposed) {
      this._manageRowViewsDebouncer?.dispose();
      this._manageRowViewsDebouncer = null;
      this.clear();
      this._initialized = false;
      this._container.dispose();
      this._parent = null;
      this._tableTitlerow = null;
      this._splitterWindow = null;
      this._titleCellTemplate.dispose();
      this._titleCellTemplate = null;
      this._rowTemplate.dispose();
      this._rowTemplate = null;
      this._columns = [];
      this._onRowHoverCallback = null;
      this._onRowSelectedCallback = null;
      this._onRowClickedCallback = null;
      this._onCellEditCallback = null;
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  updateTableItemsHeight() {
    this.tableItems.height =
      this.tableContents.height - (this._hasTitleRow ? this._tableTitlerow.height + this._splitterWindow.height : 0);
    this.onScrollBarVisibilityMayHaveChanged();
  }
  updateEmptyText() {
    if (this._hasTitleRow) {
      this.emptyTextContainer.y = this._tableTitlerow.height + this._splitterWindow.height;
      this.emptyTextContainer.height = this.tableContents.height - this.emptyTextContainer.y;
    } else {
      this.emptyTextContainer.y = 0;
      this.emptyTextContainer.height = this.tableContents.height;
    }
    this.emptyTextContainer.visible = this._rowModels.length === 0;
  }
  onTableContentsResized = __name((e) => {
    if (!this._ignoreListeners) {
      this.updateTableItemsHeight();
      this.manageRowViewsWithDebounce();
    }
  }, "onTableContentsResized");
  onScrolled = __name((e) => {
    if (!this._ignoreListeners) {
      this.onHover(null);
      this.manageRowViewsWithDebounce();
    }
  }, "onScrolled");
  initializeColumns(e) {
    this._columns = e;
    for (let t of e) {
      let r = this._titleCellTemplate.clone();
      r.text = t.columnName;
      r.width = this.getCellWidth(t.id);
      r.autoSize = t.alignment;
      this._tableTitlerow.addListItem(r);
    }
  }
  manageRowViews = __name((e = false) => {
    if (!e && this._resetScrollingNextUpdate) {
      this.tableItems.scrollV = 0;
      this._resetScrollingNextUpdate = false;
      this._forceUpdate = true;
    }
    let t = this.tableItems.getListItemAt(0);
    let r = this.tableItems.getListItemAt(this.tableItems.numListItems - 1);
    let a = this.visibleRangeFirstIndex;
    let s = this.visibleRangeLastIndex;
    let o = this._rowTemplate.height;
    let d = [];
    if (t != null) {
      d.push(t);
    }
    let c = a * o;
    let f = Math.max(0, this._rowModels.length - 1 - s) * o;
    let l =
      this._forceUpdate ||
      (this._rowModels.length < TableView.SKIP_SCROLL_RESIZE && (c !== (t?.height ?? 0) || f !== (r?.height ?? 0)));
    if (l && e) return true;
    for (let b of this._rowModels)
      if (this.shouldBeVisible(b, a, s)) {
        if (b.view == null) {
          if (!e) {
            b.view = this.createOrReuseTableRowView(b);
          }
          l = true;
        }
        if (!e && b.view != null) {
          d.push(b.view.container);
        }
      } else {
        if (b.view != null) {
          if (!e) {
            if (b === this._hoveredRow) {
              this.onHover(null);
            }
            this.recycleRowView(b.view);
            b.view = null;
          }
          l = true;
        }
      }
    if (e) return l || this._resetScrollingNextUpdate;
    if (r != null) {
      d.push(r);
    }
    this._forceUpdate = false;
    this._ignoreListeners = true;
    if (l) {
      this.tableItems.autoArrangeItems = false;
      let b = this.tableItems.scrollableRegion.height;
      let _ = this.tableItems.visibleRegion.y;
      let u = this.tableItems.scrollV;
      this.tableItems.removeListItems();
      if (t != null) {
        t.height = c;
      }
      if (r != null) {
        r.height = f;
      }
      let p = 0;
      for (let m of d) {
        m.y = p;
        this.tableItems.addListItem(m);
        p += m.height;
      }
      if (p !== b) {
        if (p > this.tableItems.height) {
          this.tableItems.scrollV = _ / (p - this.tableItems.height);
        } else {
          if (r != null) {
            r.width = this.rowWidth;
          }
          this.tableItems.scrollV = 0;
        }
      } else {
        this.tableItems.scrollV = u;
      }
      this.tableItems.autoArrangeItems = true;
      this.onScrollBarVisibilityMayHaveChanged();
    }
    this._ignoreListeners = false;
    return l;
  }, "manageRowViews");
  shouldBeVisible(e, t, r) {
    return e.i >= t && e.i <= r;
  }
  get visibleRangeFirstIndex() {
    let e = this._rowTemplate.height;
    let r = this.tableItems.visibleRegion.y;
    let a = Math.trunc(r / e);
    let s = Math.min(a - 1, this._rowModels.length - this.tableItems.height / e);
    s -= this.scrollBuffer + (s % this.lazyChunking);
    return Math.max(0, s);
  }
  get visibleRangeLastIndex() {
    let e = this._rowTemplate.height;
    let t = this.tableItems.visibleRegion;
    let r = t.y + t.height;
    let a = Math.trunc(r / e);
    let s = Math.min(a + 1, this._rowModels.length - 1);
    s += this.scrollBuffer + this.lazyChunking - (s % this.lazyChunking);
    return s;
  }
  get lazyChunking() {
    return this._minimalResourcesMode ? TableView.LAZY_CHUNKING_MINIMAL : TableView.LAZY_CHUNKING;
  }
  get scrollBuffer() {
    return this._minimalResourcesMode ? TableView.SCROLL_BUFFER : TableView.SCROLL_BUFFER_MINIMAL;
  }
  recycleRowView(e) {
    e.recycle();
    this._recycledRowViews.push(e);
  }
  createOrReuseTableRowView(e) {
    let t;
    if (this._recycledRowViews.length > 0) {
      t = this._recycledRowViews.pop();
      t.reuse(e);
      t.updateWidth();
    } else {
      t = new TableRowView(this, e);
    }
    return t;
  }
  itemListAmountChanged() {
    this.onScrollBarVisibilityMayHaveChanged();
    this.updateEmptyText();
  }
  onScrollBarVisibilityMayHaveChanged() {
    let e = this._scrollBarVisible;
    this._scrollBarVisible = this.tableItems.isScrollBarVisible;
    if (e !== this._scrollBarVisible) {
      this.resizeHorizontally();
    }
  }
  getRowForObject(e) {
    return this._rowModelsByIdentifier.get(e.identifier) ?? null;
  }
  get border() {
    return this._container.findChildByName("table_border");
  }
  get tableContents() {
    return this._container.findChildByName("table_contents");
  }
  get tableItems() {
    return this._container.findChildByName("table_items");
  }
  get emptyTextContainer() {
    return this._container.findChildByName("empty_container");
  }
};
