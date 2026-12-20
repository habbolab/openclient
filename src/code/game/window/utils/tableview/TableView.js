var TableView = class TableView {
  constructor(windowManagerComponent, parent, r = false, minimalResourcesMode = false) {
    this._parent = parent;
    this._manageRowViewsDebouncer = new DeBouncer(150, 300, () => {
      this.manageRowViews();
    });
    this._minimalResourcesMode = minimalResourcesMode;
    this._container = windowManagerComponent.buildFromXML(
      windowManagerComponent.assets.getAssetByName("table_view_xml")?.content,
    );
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
  initialize(e, hasTitleRow = true, canSelect = true) {
    if (!this._initialized) {
      this._canSelect = canSelect;
      this._recycledRowViews = [];
      this._rowModels = [];
      this._rowModelsByIdentifier = new Map();
      this._hasTitleRow = hasTitleRow;
      if (hasTitleRow) {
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
    let length = this._rowModels.length;
    let a = false;
    let s = new Set();
    let o = [];
    for (let f of e) {
      let rowForObject = this.getRowForObject(f);
      if (rowForObject != null) {
        rowForObject.update(f);
        s.add(rowForObject);
        o.push(rowForObject);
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
    for (let i = 0; i < e.length; i += 1) {
      let l = e[i];
      let b = o[i];
      if (b == null) {
        b = new TableRowModel(l, i);
        o[i] = b;
        a = true;
      }
      this._rowModelsByIdentifier.set(l.identifier, b);
      if (b.i !== i) {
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
      for (let i = 0; i < this._rowModels.length; i += 1) this._rowModels[i].index = i;
    }
    if (a || this._resetScrollingNextUpdate) {
      this.manageRowViewsWithDebounce();
    }
    if (length !== this._rowModels.length) {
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
      for (let i = 0; i < this._tableTitlerow.numListItems; i += 1) {
        let t = this._tableTitlerow.getListItemAt(i);
        if (t != null) {
          t.width = this.getCellWidth(this._columns[i].id);
        }
      }
      for (let e of this._rowModels) e.view?.updateWidth();
    }
  }
  getColumnById(e) {
    for (let t of this._columns) if (t.id === e) return t;
    return null;
  }
  getIndexOfObject(tableObject) {
    return tableObject == null ? -1 : (this.getRowForObject(tableObject)?.i ?? -1);
  }
  getObjectByIndex(e) {
    return e < 0 || e >= this._rowModels.length ? null : (this._rowModels[e]?.object ?? null);
  }
  trySelect(tableObject, t = false) {
    if (t) {
      this._onRowClickedCallback?.(tableObject);
    }
    if (
      !this._canSelect ||
      (this._selectedRow != null && tableObject != null && this._selectedRow.object === tableObject)
    )
      return;
    let r = false;
    if (this._selectedRow != null) {
      this._selectedRow.selected = false;
      this._selectedRow = null;
      r = true;
    }
    if (tableObject != null) {
      let rowForObject = this.getRowForObject(tableObject);
      if (rowForObject != null) {
        rowForObject.selected = true;
        this._selectedRow = rowForObject;
        r = true;
      }
    }
    if (r) {
      this._onRowSelectedCallback?.(this._selectedRow?.object ?? null);
    }
  }
  onHover(tableObject) {
    if (this._hoveredRow != null && tableObject != null && this._hoveredRow.object === tableObject) return;
    let t = false;
    if (this._hoveredRow != null) {
      this._hoveredRow.hovered = false;
      this._hoveredRow = null;
      t = true;
    }
    if (tableObject != null) {
      let rowForObject = this.getRowForObject(tableObject);
      if (rowForObject != null) {
        rowForObject.hovered = true;
        this._hoveredRow = rowForObject;
        t = true;
      }
    }
    if (t) {
      this._onRowHoverCallback?.(this._hoveredRow?.object ?? null);
    }
  }
  getGlobalRowRectangle(tableObject) {
    let rowForObject = this.getRowForObject(tableObject);
    if (rowForObject?.view == null) return null;
    let flashRectangle = new FlashRectangle();
    rowForObject.view.container.getGlobalRectangle(flashRectangle);
    return flashRectangle;
  }
  get selected() {
    return this._selectedRow?.object ?? null;
  }
  get size() {
    return this._rowModels.length;
  }
  onEnterNewCellValue(e, tableObject, r) {
    this._onCellEditCallback?.(tableObject, r, e);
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
  set onRowSelectedCallback(onRowSelectedCallback) {
    this._onRowSelectedCallback = onRowSelectedCallback;
  }
  set onRowClickedCallback(onRowClickedCallback) {
    this._onRowClickedCallback = onRowClickedCallback;
  }
  set onRowHoveredCallback(onRowHoverCallback) {
    this._onRowHoverCallback = onRowHoverCallback;
  }
  set onCellEditCallback(onCellEditCallback) {
    this._onCellEditCallback = onCellEditCallback;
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
  initializeColumns(columns) {
    this._columns = columns;
    for (let t of columns) {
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
    let visibleRangeFirstIndex = this.visibleRangeFirstIndex;
    let visibleRangeLastIndex = this.visibleRangeLastIndex;
    let height = this._rowTemplate.height;
    let d = [];
    if (t != null) {
      d.push(t);
    }
    let c = visibleRangeFirstIndex * height;
    let f = Math.max(0, this._rowModels.length - 1 - visibleRangeLastIndex) * height;
    let l =
      this._forceUpdate ||
      (this._rowModels.length < TableView.SKIP_SCROLL_RESIZE && (c !== (t?.height ?? 0) || f !== (r?.height ?? 0)));
    if (l && e) return true;
    for (let b of this._rowModels)
      if (this.shouldBeVisible(b, visibleRangeFirstIndex, visibleRangeLastIndex)) {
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
      let height = this.tableItems.scrollableRegion.height;
      let _ = this.tableItems.visibleRegion.y;
      let scrollV = this.tableItems.scrollV;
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
      if (p !== height) {
        if (p > this.tableItems.height) {
          this.tableItems.scrollV = _ / (p - this.tableItems.height);
        } else {
          if (r != null) {
            r.width = this.rowWidth;
          }
          this.tableItems.scrollV = 0;
        }
      } else {
        this.tableItems.scrollV = scrollV;
      }
      this.tableItems.autoArrangeItems = true;
      this.onScrollBarVisibilityMayHaveChanged();
    }
    this._ignoreListeners = false;
    return l;
  }, "manageRowViews");
  shouldBeVisible(tableRowModel, t, r) {
    return tableRowModel.i >= t && tableRowModel.i <= r;
  }
  get visibleRangeFirstIndex() {
    let height = this._rowTemplate.height;
    let r = this.tableItems.visibleRegion.y;
    let a = Math.trunc(r / height);
    let s = Math.min(a - 1, this._rowModels.length - this.tableItems.height / height);
    s -= this.scrollBuffer + (s % this.lazyChunking);
    return Math.max(0, s);
  }
  get visibleRangeLastIndex() {
    let height = this._rowTemplate.height;
    let visibleRegion = this.tableItems.visibleRegion;
    let r = visibleRegion.y + visibleRegion.height;
    let a = Math.trunc(r / height);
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
  recycleRowView(tableRowView) {
    tableRowView.recycle();
    this._recycledRowViews.push(tableRowView);
  }
  createOrReuseTableRowView(tableRowModel) {
    let t;
    if (this._recycledRowViews.length > 0) {
      t = this._recycledRowViews.pop();
      t.reuse(tableRowModel);
      t.updateWidth();
    } else {
      t = new TableRowView(this, tableRowModel);
    }
    return t;
  }
  itemListAmountChanged() {
    this.onScrollBarVisibilityMayHaveChanged();
    this.updateEmptyText();
  }
  onScrollBarVisibilityMayHaveChanged() {
    let scrollBarVisible = this._scrollBarVisible;
    this._scrollBarVisible = this.tableItems.isScrollBarVisible;
    if (scrollBarVisible !== this._scrollBarVisible) {
      this.resizeHorizontally();
    }
  }
  getRowForObject(tableObject) {
    return this._rowModelsByIdentifier.get(tableObject.identifier) ?? null;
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
