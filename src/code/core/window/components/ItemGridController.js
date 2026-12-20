var ItemGridController = class extends ItemListController {
  static {
    __name(this, "ItemGridController");
  }
  _containerResizeToColumns = false;
  _useVerticalSpacing = false;
  _verticalSpacing = 0;
  _shouldRebuildGridOnResize = true;
  _isGridRebuilding = false;
  _listEventProcedure = __name((windowEvent, windowModel) => {
    this.listEventProc(windowEvent, windowModel);
  }, "_listEventProcedure");
  set spacing(spacing) {
    let index = this.numListItems;
    if (!this._useVerticalSpacing)
      for (; index-- > 0;) {
        let column = this.getListItemAt(index);
        if (column != null) {
          column.spacing = spacing;
        }
      }
    super.spacing = spacing;
  }
  get spacing() {
    return super.spacing;
  }
  set background(background) {
    super.background = background;
    for (let i = 0; i < this.numListItems; i++) {
      let column = this.getListItemAt(i);
      if (column != null) {
        column.background = background;
      }
    }
  }
  get background() {
    return super.background;
  }
  set color(color) {
    super.color = color;
    for (let i = 0; i < this.numListItems; i++) {
      let column = this.getListItemAt(i);
      if (column != null) {
        column.color = color;
      }
    }
  }
  get color() {
    return super.color;
  }
  set autoArrangeItems(autoArrangeItems) {
    super.autoArrangeItems = autoArrangeItems;
    for (let i = 0; i < this.numColumns; i++) {
      let column = this.getListItemAt(i);
      if (column != null) {
        column.autoArrangeItems = autoArrangeItems;
      }
    }
  }
  get autoArrangeItems() {
    return super.autoArrangeItems;
  }
  get shouldRebuildGridOnResize() {
    return this._shouldRebuildGridOnResize;
  }
  set shouldRebuildGridOnResize(shouldRebuildGridOnResize) {
    this._shouldRebuildGridOnResize = shouldRebuildGridOnResize;
  }
  set verticalSpacing(verticalSpacing) {
    this._verticalSpacing = verticalSpacing;
    this._useVerticalSpacing = true;
    let index = this.numListItems;
    for (; index-- > 0;) {
      let column = this.getListItemAt(index);
      if (column != null) {
        column.spacing = verticalSpacing;
      }
    }
  }
  get iterator() {
    return new ItemGridIterator(this);
  }
  get numGridItems() {
    let count = 0;
    let index = this.numListItems;
    for (; index-- > 0;) count += this.getListItemAt(index)?.numListItems ?? 0;
    return count;
  }
  get numColumns() {
    return this.numListItems;
  }
  get numRows() {
    let rows = 0;
    for (let i = 0; i < this.numColumns; i++) rows = Math.max(rows, this.getListItemAt(i)?.numListItems ?? 0);
    return rows;
  }
  constructWindow(
    name,
    type,
    style,
    param,
    context,
    rectangle,
    parent,
    procedure = null,
    properties = null,
    tags = null,
    id = 0,
    dynamicStyle = "",
  ) {
    super.constructWindow(
      name,
      type,
      style,
      param,
      context,
      rectangle,
      parent,
      procedure,
      properties,
      tags,
      id,
      dynamicStyle,
    );
    this._horizontal = type !== WindowType.WINDOW_TYPE_ITEMGRID_HORIZONTAL;
    this._scaleToFitItems = true;
    if (!this._horizontal) throw new Error("Horizontal item grid not yet implemented!");
  }
  update(windowController, windowEvent) {
    let handled = super.update(windowController, windowEvent);
    switch (windowEvent.type) {
      case WindowEvent.WINDOW_EVENT_RESIZED:
        if (this._shouldRebuildGridOnResize) {
          this.rebuildGridStructure();
        }
        break;
      case WindowMouseEvent.WHEEL:
      case WindowMouseEvent.WHEEL_HORIZONTAL: {
        let mouseEvent = windowEvent;
        let scrollWheelHorizontal = this.getScrollWheelHorizontal(mouseEvent);
        if (mouseEvent.type !== WindowMouseEvent.WHEEL_HORIZONTAL || scrollWheelHorizontal) {
          this.scrollWithWheel(this.getScrollWheelDelta(mouseEvent) * 0.5, scrollWheelHorizontal);
          handled = true;
        }
        break;
      }
    }
    return handled;
  }
  get isScrollHorizontal() {
    return !this._horizontal;
  }
  addGridItem(windowModel) {
    this.resolveColumnForNextItem(windowModel);
    return windowModel;
  }
  addGridItemAt(windowModel, index) {
    this.offsetGridItemsForwards(windowModel, Math.min(this.numGridItems, index >>> 0));
    return windowModel;
  }
  getGridItemAt(index) {
    let column = this.resolveColumnByIndex(index);
    return column == null || this.numColumns === 0 ? null : column.getListItemAt(Math.floor(index / this.numColumns));
  }
  getGridItemByID(id) {
    for (let i = 0; i < this.numColumns; i++) {
      let listItemByID = this.getListItemAt(i)?.getListItemByID(id);
      if (listItemByID != null) return listItemByID;
    }
    return null;
  }
  getGridItemByName(name) {
    for (let i = 0; i < this.numColumns; i++) {
      let gridItem = this.getListItemAt(i)?.getListItemByName(name);
      if (gridItem != null) return gridItem;
    }
    return null;
  }
  getGridItemByTag(tag) {
    for (let i = 0; i < this.numColumns; i++) {
      let listItemByTag = this.getChildAt(i)?.getListItemByTag(tag);
      if (listItemByTag != null) return listItemByTag;
    }
    return null;
  }
  getGridItemIndex(windowModel) {
    let column = this.resolveColumnByItem(windowModel);
    return column == null ? -1 : column.getListItemIndex(windowModel) * this.numColumns + this.getColumnIndex(column);
  }
  removeGridItem(windowModel) {
    let gridItemIndex = this.getGridItemIndex(windowModel);
    if (gridItemIndex === -1) return null;
    if (this.offsetGridItemsBackwards(gridItemIndex) !== windowModel) throw new Error("Item grid is out of order!");
    let column = this.resolveColumnByIndex(gridItemIndex);
    if (column != null) {
      if (this._horizontal) {
        column.height = column.scrollableRegion.height;
      } else {
        column.width = column.scrollableRegion.width;
      }
    }
    return windowModel;
  }
  removeGridItemAt(index) {
    let gridItem = this.getGridItemAt(index);
    return gridItem != null ? this.removeGridItem(gridItem) : null;
  }
  setGridItemIndex(windowModel, index) {
    if (this.removeGridItem(windowModel) == null) throw new Error("Item not found in grid!");
    this.addListItemAt(windowModel, index);
  }
  swapGridItems(firstItem, secondItem) {
    throw new Error("ItemGridWindow / Unimplemented method!");
  }
  swapGridItemsAt(firstIndex, secondIndex) {
    let firstItem = this.getGridItemAt(firstIndex);
    let secondItem = this.getGridItemAt(secondIndex);
    if (firstItem != null && secondItem != null) {
      this.swapGridItems(firstItem, secondItem);
    }
  }
  removeGridItems() {
    for (let i = 0; i < this.numColumns; i++) {
      let column = this.getListItemAt(i);
      if (column != null) {
        column.removeListItems();
        if (this._horizontal) {
          column.height = 0;
        } else {
          column.width = 0;
        }
      }
    }
  }
  destroyGridItems() {
    for (let i = 0; i < this.numColumns; i++) {
      let column = this.getListItemAt(i);
      if (column != null) {
        column.destroyListItems();
        if (this._horizontal) {
          column.height = 0;
        } else {
          column.width = 0;
        }
      }
    }
    this.destroyListItems();
  }
  rebuildGridStructure() {
    if (this._isGridRebuilding) return;
    this._isGridRebuilding = true;
    let remaining = this.numGridItems;
    let items = [];
    let numColumns = this.numColumns;
    let autoArrangeItems = this.autoArrangeItems;
    for (this.autoArrangeItems = false; remaining > 0;)
      for (let j = 0; j < numColumns; j++) {
        let item = this.getListItemAt(j)?.removeListItemAt(0) ?? null;
        if (item != null) {
          items.push(item);
        }
        if (--remaining < 1) break;
      }
    this.destroyListItems();
    this.autoArrangeItems = autoArrangeItems;
    for (let item of items) this.addGridItem(item);
    if (this._containerResizeToColumns) {
      let maxHeight = 0;
      for (let i = 0; i < this.numColumns; i++) {
        let column = this.getListItemAt(i);
        if (column != null) {
          column.autoArrangeItems = true;
          column.height = column.scrollableRegion.height;
          maxHeight = Math.max(maxHeight, column.height);
        }
      }
      this._container.height = maxHeight;
    }
    this._isGridRebuilding = false;
  }
  set containerResizeToColumns(containerResizeToColumns) {
    this._containerResizeToColumns = containerResizeToColumns;
  }
  get containerResizeToColumns() {
    return this._containerResizeToColumns;
  }
  get properties() {
    let properties = super.properties;
    properties.push(this.createProperty(PropertyKeys.CONTAINER_RESIZE_TO_COLUMNS, this.containerResizeToColumns));
    return properties;
  }
  set properties(properties) {
    for (let property of properties)
      if (property.key === PropertyKeys.CONTAINER_RESIZE_TO_COLUMNS) {
        this.containerResizeToColumns = !!property.value;
      }
    super.properties = properties;
  }
  listEventProc(windowEvent, windowModel) {}
  listItemEventHandler(windowEvent) {
    if (windowEvent.type === WindowEvent.WINDOW_EVENT_DESTROYED) {
      let target = windowEvent.target;
      this.removeGridItem(target);
    }
  }
  getColumnIndex(itemListWindow) {
    return this.getListItemIndex(itemListWindow);
  }
  resolveColumnByIndex(index) {
    return this.numColumns > 0 ? this.getListItemAt(index % this.numColumns) : null;
  }
  getColumnNumberByItemIndex(itemIndex) {
    return ((itemIndex >>> 0) % this.numColumns) >>> 0;
  }
  getRowNumberByItemIndex(itemIndex) {
    return ((itemIndex >>> 0) / this.numColumns) >>> 0;
  }
  populate(items) {
    let autoArrangeItems = this.autoArrangeItems;
    this.autoArrangeItems = false;
    let gridItemCount = this.numGridItems;
    let columnCount = this.numColumns;
    for (let item of items) {
      if (columnCount === 0) {
        this.addColumnForItem(item);
        columnCount += 1;
        continue;
      }
      let column;
      if (gridItemCount > 0) {
        let lastColumn = this.resolveColumnByIndex(gridItemCount > 0 ? gridItemCount - 1 : 0);
        let lastColumnIndex = lastColumn != null ? this.getListItemIndex(lastColumn) : -1;
        let isLastColumn = lastColumnIndex > -1 ? lastColumnIndex === columnCount - 1 : true;
        if (
          isLastColumn &&
          lastColumn != null &&
          lastColumn.numListItems === 1 &&
          lastColumn.right + item.width <= this._modelWidth
        ) {
          this.addColumnForItem(item);
          continue;
        }
        column = this.getListItemAt(isLastColumn ? 0 : lastColumnIndex + 1);
      } else column = this.getListItemAt(0);
      column?.addListItem(item);
      gridItemCount += 1;
      if (column != null) {
        if (item.width > column.width) {
          column.width = item.width;
        }
        if (item.bottom > column.height) {
          column.height = item.bottom;
        }
      }
    }
    this.autoArrangeItems = autoArrangeItems;
  }
  resolveColumnByItem(windowModel) {
    let index = this.numColumns;
    for (; index-- > 0;) {
      let column = this.getListItemAt(index);
      if (column != null && column.getListItemIndex(windowModel) > -1) return column;
    }
    return null;
  }
  resolveColumnForNextItem(windowModel) {
    if (this.numColumns === 0) return this.addColumnForItem(windowModel);
    let numGridItems = this.numGridItems;
    let column;
    if (numGridItems > 0) {
      let lastColumn = this.resolveColumnByIndex(numGridItems > 0 ? numGridItems - 1 : 0);
      let lastColumnIndex = lastColumn != null ? this.getListItemIndex(lastColumn) : -1;
      let isLastColumn = lastColumnIndex > -1 ? lastColumnIndex === this.numColumns - 1 : true;
      if (
        isLastColumn &&
        lastColumn != null &&
        lastColumn.numListItems === 1 &&
        lastColumn.right + windowModel.width <= this._modelWidth
      )
        return this.addColumnForItem(windowModel);
      column = this.getListItemAt(isLastColumn ? 0 : lastColumnIndex + 1);
    } else column = this.getListItemAt(0);
    return column == null
      ? this.addColumnForItem(windowModel)
      : (column.addListItem(windowModel),
        windowModel.width > column.width && (column.width = windowModel.width),
        windowModel.bottom > column.height && (column.height = windowModel.bottom),
        column);
  }
  addColumnForItem(windowModel) {
    let column = this._context.create(
      `${this._name}_COLUMN_${this.numListItems}`,
      null,
      WindowType.WINDOW_TYPE_ITEMLIST_VERTICAL,
      WindowStyle.WINDOW_STYLE_DEFAULT,
      WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT | WindowParam.WINDOW_PARAM_NULL,
      new FlashRectangle(0, 0, Math.max(windowModel.width, 0), Math.max(windowModel.height, 0)),
      this._listEventProcedure,
      null,
      this.numListItems,
      null,
      "",
      [WindowController.TAG_INTERNAL, WindowController.TAG_EXCLUDE],
    );
    column.isPartOfGridWindow = true;
    column.background = this.background;
    column.color = this.color;
    column.spacing = this._useVerticalSpacing ? this._verticalSpacing : this._spacing;
    this.addListItem(column);
    column.addListItem(windowModel);
    return column;
  }
  removeColumnAt(index) {
    this.removeChildAt(index)?.dispose();
  }
  offsetGridItemsForwards(windowModel, index) {
    let numGridItems = this.numGridItems;
    let itemIndex = numGridItems - 1;
    let numColumns = this.numColumns;
    for (let i = 0; i < numColumns; i++) {
      let column = this.getListItemAt(i);
      if (column != null) {
        column.autoArrangeItems = false;
      }
    }
    if (numGridItems <= index) this.resolveColumnForNextItem(windowModel);
    else {
      if (this.numRows === 1) {
        let lastItem = this.getGridItemAt(itemIndex);
        if (lastItem != null) {
          this.resolveColumnForNextItem(lastItem);
        }
        itemIndex -= 1;
      }
      for (; itemIndex >= index;) {
        let item = this.getGridItemAt(itemIndex);
        let rowNumberByItemIndex = this.getRowNumberByItemIndex(itemIndex + 1);
        let targetColumn = this.resolveColumnByIndex(itemIndex + 1);
        if (item != null && targetColumn != null) {
          targetColumn.addListItemAt(item, rowNumberByItemIndex);
        }
        itemIndex -= 1;
      }
      this.resolveColumnByIndex(index)?.addListItemAt(windowModel, Math.floor(index / this.numColumns));
    }
    let maxHeight = 0;
    for (let i = 0; i < this.numColumns; i++) {
      let column = this.getListItemAt(i);
      if (column != null) {
        column.autoArrangeItems = true;
        column.height = column.scrollableRegion.height;
        maxHeight = Math.max(maxHeight, column.height);
      }
    }
    this._container.height = maxHeight;
  }
  offsetGridItemsBackwards(itemIndex) {
    if (this.numColumns === 0) return null;
    let rowNumber = this.getRowNumberByItemIndex(itemIndex);
    let removedItem = this.resolveColumnByIndex(itemIndex)?.removeListItemAt(rowNumber) ?? null;
    let numGridItems = this.numGridItems;
    let index = itemIndex;
    if (removedItem == null) return null;
    for (let i = 0; i < this.numColumns; i++) {
      let column = this.getListItemAt(i);
      if (column != null) {
        column.autoArrangeItems = false;
      }
    }
    for (; index < numGridItems;) {
      rowNumber = this.getRowNumberByItemIndex(index);
      let nextItem = this.getGridItemAt(index + 1);
      let targetColumn = this.resolveColumnByIndex(index);
      if (nextItem != null && targetColumn != null) {
        targetColumn.addListItemAt(nextItem, rowNumber);
      }
      index += 1;
    }
    let maxHeight = 0;
    for (let i = 0; i < this.numColumns; i++) {
      let column = this.getListItemAt(i);
      if (column != null) {
        column.autoArrangeItems = true;
        column.height = column.scrollableRegion.height;
        maxHeight = Math.max(maxHeight, column.height);
      }
    }
    this._container.height = maxHeight;
    return removedItem;
  }
};
