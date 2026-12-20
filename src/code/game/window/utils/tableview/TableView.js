var TableView = class TableView {
  constructor(windowManagerComponent, parent, fillVertically = false, minimalResourcesMode = false) {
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
    if (fillVertically) {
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
  initialize(columns, hasTitleRow = true, canSelect = true) {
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
      this.initializeColumns(columns);
      this._initialized = true;
    }
  }
  setObjects(objects, resetScrolling = false) {
    if (!this._initialized) return;
    if (objects.length === 0) {
      this.clear();
      return;
    }
    this._ignoreListeners = true;
    let length = this._rowModels.length;
    let changed = false;
    let matchedRows = new Set();
    let orderedRows = [];
    for (let object of objects) {
      let rowForObject = this.getRowForObject(object);
      if (rowForObject != null) {
        rowForObject.update(object);
        matchedRows.add(rowForObject);
        orderedRows.push(rowForObject);
      } else {
        orderedRows.push(null);
      }
    }
    let selectionRemoved = false;
    let hoverRemoved = false;
    for (let rowModel of this._rowModels)
      if (!matchedRows.has(rowModel)) {
        if (this._selectedRow === rowModel) {
          this._selectedRow = null;
          selectionRemoved = true;
        }
        if (this._hoveredRow === rowModel) {
          this._hoveredRow = null;
          hoverRemoved = true;
        }
        if (rowModel.view != null) {
          this.recycleRowView(rowModel.view);
          rowModel.view = null;
          this._forceUpdate = true;
        }
        changed = true;
        rowModel.dispose();
      }
    this._rowModelsByIdentifier = new Map();
    for (let i = 0; i < objects.length; i += 1) {
      let object = objects[i];
      let rowModel = orderedRows[i];
      if (rowModel == null) {
        rowModel = new TableRowModel(object, i);
        orderedRows[i] = rowModel;
        changed = true;
      }
      this._rowModelsByIdentifier.set(object.identifier, rowModel);
      if (rowModel.i !== i) {
        changed = true;
      }
    }
    this._rowModels = orderedRows.filter((rowModel) => rowModel != null);
    this._ignoreListeners = false;
    this._resetScrollingNextUpdate = this._resetScrollingNextUpdate || resetScrolling;
    if (changed) {
      if (this._hoveredRow != null && this._rowModels[this._hoveredRow.i] !== this._hoveredRow) {
        this.onHover(null);
      }
      for (let i = 0; i < this._rowModels.length; i += 1) this._rowModels[i].index = i;
    }
    if (changed || this._resetScrollingNextUpdate) {
      this.manageRowViewsWithDebounce();
    }
    if (length !== this._rowModels.length) {
      this.itemListAmountChanged();
    }
    if (selectionRemoved) {
      this._onRowSelectedCallback?.(null);
    }
    if (hoverRemoved) {
      this._onRowHoverCallback?.(null);
    }
  }
  updateObject(tableObject) {
    this.getRowForObject(tableObject)?.update(tableObject);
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
    let firstItem = this.tableItems.getListItemAt(0);
    let lastItem = this.tableItems.getListItemAt(this.tableItems.numListItems - 1);
    this.tableItems.removeListItems();
    if (firstItem != null) {
      firstItem.height = 0;
      this.tableItems.addListItem(firstItem);
    }
    if (lastItem != null) {
      lastItem.height = 0;
      this.tableItems.addListItem(lastItem);
    }
    this._ignoreListeners = false;
    for (let rowModel of this._rowModels) {
      if (rowModel.view != null) {
        this.recycleRowView(rowModel.view);
        rowModel.view = null;
      }
      rowModel.dispose();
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
        let titleCell = this._tableTitlerow.getListItemAt(i);
        if (titleCell != null) {
          titleCell.width = this.getCellWidth(this._columns[i].id);
        }
      }
      for (let rowModel of this._rowModels) rowModel.view?.updateWidth();
    }
  }
  getColumnById(id) {
    for (let column of this._columns) if (column.id === id) return column;
    return null;
  }
  getIndexOfObject(tableObject) {
    return tableObject == null ? -1 : (this.getRowForObject(tableObject)?.i ?? -1);
  }
  getObjectByIndex(index) {
    return index < 0 || index >= this._rowModels.length ? null : (this._rowModels[index]?.object ?? null);
  }
  trySelect(tableObject, fireClick = false) {
    if (fireClick) {
      this._onRowClickedCallback?.(tableObject);
    }
    if (
      !this._canSelect ||
      (this._selectedRow != null && tableObject != null && this._selectedRow.object === tableObject)
    )
      return;
    let selectionChanged = false;
    if (this._selectedRow != null) {
      this._selectedRow.selected = false;
      this._selectedRow = null;
      selectionChanged = true;
    }
    if (tableObject != null) {
      let rowForObject = this.getRowForObject(tableObject);
      if (rowForObject != null) {
        rowForObject.selected = true;
        this._selectedRow = rowForObject;
        selectionChanged = true;
      }
    }
    if (selectionChanged) {
      this._onRowSelectedCallback?.(this._selectedRow?.object ?? null);
    }
  }
  onHover(tableObject) {
    if (this._hoveredRow != null && tableObject != null && this._hoveredRow.object === tableObject) return;
    let hoverChanged = false;
    if (this._hoveredRow != null) {
      this._hoveredRow.hovered = false;
      this._hoveredRow = null;
      hoverChanged = true;
    }
    if (tableObject != null) {
      let rowForObject = this.getRowForObject(tableObject);
      if (rowForObject != null) {
        rowForObject.hovered = true;
        this._hoveredRow = rowForObject;
        hoverChanged = true;
      }
    }
    if (hoverChanged) {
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
  onEnterNewCellValue(value, tableObject, columnId) {
    this._onCellEditCallback?.(tableObject, columnId, value);
  }
  get rowWidth() {
    return this.tableContents.width - (this._scrollBarVisible ? TableView.SCROLLBAR_OFFSET : 0);
  }
  getCellWidth(columnId) {
    return this.rowWidth * (this.getColumnById(columnId)?.widthFactor ?? 0);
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
  onTableContentsResized = __name((event) => {
    if (!this._ignoreListeners) {
      this.updateTableItemsHeight();
      this.manageRowViewsWithDebounce();
    }
  }, "onTableContentsResized");
  onScrolled = __name((event) => {
    if (!this._ignoreListeners) {
      this.onHover(null);
      this.manageRowViewsWithDebounce();
    }
  }, "onScrolled");
  initializeColumns(columns) {
    this._columns = columns;
    for (let column of columns) {
      let titleCell = this._titleCellTemplate.clone();
      titleCell.text = column.columnName;
      titleCell.width = this.getCellWidth(column.id);
      titleCell.autoSize = column.alignment;
      this._tableTitlerow.addListItem(titleCell);
    }
  }
  manageRowViews = __name((dryRun = false) => {
    if (!dryRun && this._resetScrollingNextUpdate) {
      this.tableItems.scrollV = 0;
      this._resetScrollingNextUpdate = false;
      this._forceUpdate = true;
    }
    let firstItem = this.tableItems.getListItemAt(0);
    let lastItem = this.tableItems.getListItemAt(this.tableItems.numListItems - 1);
    let visibleRangeFirstIndex = this.visibleRangeFirstIndex;
    let visibleRangeLastIndex = this.visibleRangeLastIndex;
    let height = this._rowTemplate.height;
    let items = [];
    if (firstItem != null) {
      items.push(firstItem);
    }
    let topSpacerHeight = visibleRangeFirstIndex * height;
    let bottomSpacerHeight = Math.max(0, this._rowModels.length - 1 - visibleRangeLastIndex) * height;
    let changed =
      this._forceUpdate ||
      (this._rowModels.length < TableView.SKIP_SCROLL_RESIZE &&
        (topSpacerHeight !== (firstItem?.height ?? 0) || bottomSpacerHeight !== (lastItem?.height ?? 0)));
    if (changed && dryRun) return true;
    for (let rowModel of this._rowModels)
      if (this.shouldBeVisible(rowModel, visibleRangeFirstIndex, visibleRangeLastIndex)) {
        if (rowModel.view == null) {
          if (!dryRun) {
            rowModel.view = this.createOrReuseTableRowView(rowModel);
          }
          changed = true;
        }
        if (!dryRun && rowModel.view != null) {
          items.push(rowModel.view.container);
        }
      } else {
        if (rowModel.view != null) {
          if (!dryRun) {
            if (rowModel === this._hoveredRow) {
              this.onHover(null);
            }
            this.recycleRowView(rowModel.view);
            rowModel.view = null;
          }
          changed = true;
        }
      }
    if (dryRun) return changed || this._resetScrollingNextUpdate;
    if (lastItem != null) {
      items.push(lastItem);
    }
    this._forceUpdate = false;
    this._ignoreListeners = true;
    if (changed) {
      this.tableItems.autoArrangeItems = false;
      let height = this.tableItems.scrollableRegion.height;
      let visibleTop = this.tableItems.visibleRegion.y;
      let scrollV = this.tableItems.scrollV;
      this.tableItems.removeListItems();
      if (firstItem != null) {
        firstItem.height = topSpacerHeight;
      }
      if (lastItem != null) {
        lastItem.height = bottomSpacerHeight;
      }
      let totalHeight = 0;
      for (let item of items) {
        item.y = totalHeight;
        this.tableItems.addListItem(item);
        totalHeight += item.height;
      }
      if (totalHeight !== height) {
        if (totalHeight > this.tableItems.height) {
          this.tableItems.scrollV = visibleTop / (totalHeight - this.tableItems.height);
        } else {
          if (lastItem != null) {
            lastItem.width = this.rowWidth;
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
    return changed;
  }, "manageRowViews");
  shouldBeVisible(tableRowModel, firstIndex, lastIndex) {
    return tableRowModel.i >= firstIndex && tableRowModel.i <= lastIndex;
  }
  get visibleRangeFirstIndex() {
    let height = this._rowTemplate.height;
    let visibleTop = this.tableItems.visibleRegion.y;
    let topRow = Math.trunc(visibleTop / height);
    let firstIndex = Math.min(topRow - 1, this._rowModels.length - this.tableItems.height / height);
    firstIndex -= this.scrollBuffer + (firstIndex % this.lazyChunking);
    return Math.max(0, firstIndex);
  }
  get visibleRangeLastIndex() {
    let height = this._rowTemplate.height;
    let visibleRegion = this.tableItems.visibleRegion;
    let visibleBottom = visibleRegion.y + visibleRegion.height;
    let bottomRow = Math.trunc(visibleBottom / height);
    let lastIndex = Math.min(bottomRow + 1, this._rowModels.length - 1);
    lastIndex += this.scrollBuffer + this.lazyChunking - (lastIndex % this.lazyChunking);
    return lastIndex;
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
    let rowView;
    if (this._recycledRowViews.length > 0) {
      rowView = this._recycledRowViews.pop();
      rowView.reuse(tableRowModel);
      rowView.updateWidth();
    } else {
      rowView = new TableRowView(this, tableRowModel);
    }
    return rowView;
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
