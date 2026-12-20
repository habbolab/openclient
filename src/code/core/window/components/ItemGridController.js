var ItemGridController = class extends ItemListController {
  static {
    __name(this, "ItemGridController");
  }
  _containerResizeToColumns = false;
  _useVerticalSpacing = false;
  _verticalSpacing = 0;
  _shouldRebuildGridOnResize = true;
  _isGridRebuilding = false;
  _listEventProcedure = __name((e, t) => {
    this.listEventProc(e, t);
  }, "_listEventProcedure");
  set spacing(e) {
    let t = this.numListItems;
    if (!this._useVerticalSpacing)
      for (; t-- > 0;) {
        let r = this.getListItemAt(t);
        if (r != null) {
          r.spacing = e;
        }
      }
    super.spacing = e;
  }
  get spacing() {
    return super.spacing;
  }
  set background(e) {
    super.background = e;
    for (let i = 0; i < this.numListItems; i++) {
      let r = this.getListItemAt(i);
      if (r != null) {
        r.background = e;
      }
    }
  }
  get background() {
    return super.background;
  }
  set color(e) {
    super.color = e;
    for (let i = 0; i < this.numListItems; i++) {
      let r = this.getListItemAt(i);
      if (r != null) {
        r.color = e;
      }
    }
  }
  get color() {
    return super.color;
  }
  set autoArrangeItems(e) {
    super.autoArrangeItems = e;
    for (let i = 0; i < this.numColumns; i++) {
      let r = this.getListItemAt(i);
      if (r != null) {
        r.autoArrangeItems = e;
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
    let t = this.numListItems;
    for (; t-- > 0;) {
      let r = this.getListItemAt(t);
      if (r != null) {
        r.spacing = verticalSpacing;
      }
    }
  }
  get iterator() {
    return new ItemGridIterator(this);
  }
  get numGridItems() {
    let e = 0;
    let t = this.numListItems;
    for (; t-- > 0;) e += this.getListItemAt(t)?.numListItems ?? 0;
    return e;
  }
  get numColumns() {
    return this.numListItems;
  }
  get numRows() {
    let e = 0;
    for (let i = 0; i < this.numColumns; i++) e = Math.max(e, this.getListItemAt(i)?.numListItems ?? 0);
    return e;
  }
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
    this._horizontal = t !== WindowType.WINDOW_TYPE_ITEMGRID_HORIZONTAL;
    this._scaleToFitItems = true;
    if (!this._horizontal) throw new Error("Horizontal item grid not yet implemented!");
  }
  update(windowController, windowEvent) {
    let r = super.update(windowController, windowEvent);
    switch (windowEvent.type) {
      case WindowEvent.WINDOW_EVENT_RESIZED:
        if (this._shouldRebuildGridOnResize) {
          this.rebuildGridStructure();
        }
        break;
      case WindowMouseEvent.WHEEL:
      case WindowMouseEvent.WHEEL_HORIZONTAL: {
        let a = windowEvent;
        let scrollWheelHorizontal = this.getScrollWheelHorizontal(a);
        if (a.type !== WindowMouseEvent.WHEEL_HORIZONTAL || scrollWheelHorizontal) {
          this.scrollWithWheel(this.getScrollWheelDelta(a) * 0.5, scrollWheelHorizontal);
          r = true;
        }
        break;
      }
    }
    return r;
  }
  get isScrollHorizontal() {
    return !this._horizontal;
  }
  addGridItem(windowModel) {
    this.resolveColumnForNextItem(windowModel);
    return windowModel;
  }
  addGridItemAt(windowModel, t) {
    this.offsetGridItemsForwards(windowModel, Math.min(this.numGridItems, t >>> 0));
    return windowModel;
  }
  getGridItemAt(e) {
    let t = this.resolveColumnByIndex(e);
    return t == null || this.numColumns === 0 ? null : t.getListItemAt(Math.floor(e / this.numColumns));
  }
  getGridItemByID(e) {
    for (let i = 0; i < this.numColumns; i++) {
      let listItemByID = this.getListItemAt(i)?.getListItemByID(e);
      if (listItemByID != null) return listItemByID;
    }
    return null;
  }
  getGridItemByName(e) {
    for (let i = 0; i < this.numColumns; i++) {
      let listItemByName = this.getListItemAt(i)?.getListItemByName(e);
      if (listItemByName != null) return listItemByName;
    }
    return null;
  }
  getGridItemByTag(e) {
    for (let i = 0; i < this.numColumns; i++) {
      let listItemByTag = this.getChildAt(i)?.getListItemByTag(e);
      if (listItemByTag != null) return listItemByTag;
    }
    return null;
  }
  getGridItemIndex(windowModel) {
    let t = this.resolveColumnByItem(windowModel);
    return t == null ? -1 : t.getListItemIndex(windowModel) * this.numColumns + this.getColumnIndex(t);
  }
  removeGridItem(windowModel) {
    let gridItemIndex = this.getGridItemIndex(windowModel);
    if (gridItemIndex === -1) return null;
    if (this.offsetGridItemsBackwards(gridItemIndex) !== windowModel) throw new Error("Item grid is out of order!");
    let r = this.resolveColumnByIndex(gridItemIndex);
    if (r != null) {
      if (this._horizontal) {
        r.height = r.scrollableRegion.height;
      } else {
        r.width = r.scrollableRegion.width;
      }
    }
    return windowModel;
  }
  removeGridItemAt(e) {
    let t = this.getGridItemAt(e);
    return t != null ? this.removeGridItem(t) : null;
  }
  setGridItemIndex(windowModel, t) {
    if (this.removeGridItem(windowModel) == null) throw new Error("Item not found in grid!");
    this.addListItemAt(windowModel, t);
  }
  swapGridItems(e, t) {
    throw new Error("ItemGridWindow / Unimplemented method!");
  }
  swapGridItemsAt(e, t) {
    let r = this.getGridItemAt(e);
    let a = this.getGridItemAt(t);
    if (r != null && a != null) {
      this.swapGridItems(r, a);
    }
  }
  removeGridItems() {
    for (let i = 0; i < this.numColumns; i++) {
      let t = this.getListItemAt(i);
      if (t != null) {
        t.removeListItems();
        if (this._horizontal) {
          t.height = 0;
        } else {
          t.width = 0;
        }
      }
    }
  }
  destroyGridItems() {
    for (let i = 0; i < this.numColumns; i++) {
      let t = this.getListItemAt(i);
      if (t != null) {
        t.destroyListItems();
        if (this._horizontal) {
          t.height = 0;
        } else {
          t.width = 0;
        }
      }
    }
    this.destroyListItems();
  }
  rebuildGridStructure() {
    if (this._isGridRebuilding) return;
    this._isGridRebuilding = true;
    let e = this.numGridItems;
    let t = [];
    let numColumns = this.numColumns;
    let autoArrangeItems = this.autoArrangeItems;
    for (this.autoArrangeItems = false; e > 0;)
      for (let j = 0; j < numColumns; j++) {
        let d = this.getListItemAt(j)?.removeListItemAt(0) ?? null;
        if (d != null) {
          t.push(d);
        }
        if (--e < 1) break;
      }
    this.destroyListItems();
    this.autoArrangeItems = autoArrangeItems;
    for (let s of t) this.addGridItem(s);
    if (this._containerResizeToColumns) {
      let s = 0;
      for (let i = 0; i < this.numColumns; i++) {
        let d = this.getListItemAt(i);
        if (d != null) {
          d.autoArrangeItems = true;
          d.height = d.scrollableRegion.height;
          s = Math.max(s, d.height);
        }
      }
      this._container.height = s;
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
  set properties(e) {
    for (let t of e)
      if (t.key === PropertyKeys.CONTAINER_RESIZE_TO_COLUMNS) {
        this.containerResizeToColumns = !!t.value;
      }
    super.properties = e;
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
  resolveColumnByIndex(e) {
    return this.numColumns > 0 ? this.getListItemAt(e % this.numColumns) : null;
  }
  getColumnNumberByItemIndex(e) {
    return ((e >>> 0) % this.numColumns) >>> 0;
  }
  getRowNumberByItemIndex(e) {
    return ((e >>> 0) / this.numColumns) >>> 0;
  }
  populate(e) {
    let autoArrangeItems = this.autoArrangeItems;
    this.autoArrangeItems = false;
    let r = this.numGridItems;
    let a = this.numColumns;
    for (let s of e) {
      if (a === 0) {
        this.addColumnForItem(s);
        a += 1;
        continue;
      }
      let o;
      if (r > 0) {
        let d = this.resolveColumnByIndex(r > 0 ? r - 1 : 0);
        let c = d != null ? this.getListItemIndex(d) : -1;
        let f = c > -1 ? c === a - 1 : true;
        if (f && d != null && d.numListItems === 1 && d.right + s.width <= this._modelWidth) {
          this.addColumnForItem(s);
          continue;
        }
        o = this.getListItemAt(f ? 0 : c + 1);
      } else o = this.getListItemAt(0);
      o?.addListItem(s);
      r += 1;
      if (o != null) {
        if (s.width > o.width) {
          o.width = s.width;
        }
        if (s.bottom > o.height) {
          o.height = s.bottom;
        }
      }
    }
    this.autoArrangeItems = autoArrangeItems;
  }
  resolveColumnByItem(windowModel) {
    let t = this.numColumns;
    for (; t-- > 0;) {
      let r = this.getListItemAt(t);
      if (r != null && r.getListItemIndex(windowModel) > -1) return r;
    }
    return null;
  }
  resolveColumnForNextItem(windowModel) {
    if (this.numColumns === 0) return this.addColumnForItem(windowModel);
    let numGridItems = this.numGridItems;
    let r;
    if (numGridItems > 0) {
      let a = this.resolveColumnByIndex(numGridItems > 0 ? numGridItems - 1 : 0);
      let s = a != null ? this.getListItemIndex(a) : -1;
      let o = s > -1 ? s === this.numColumns - 1 : true;
      if (o && a != null && a.numListItems === 1 && a.right + windowModel.width <= this._modelWidth)
        return this.addColumnForItem(windowModel);
      r = this.getListItemAt(o ? 0 : s + 1);
    } else r = this.getListItemAt(0);
    return r == null
      ? this.addColumnForItem(windowModel)
      : (r.addListItem(windowModel),
        windowModel.width > r.width && (r.width = windowModel.width),
        windowModel.bottom > r.height && (r.height = windowModel.bottom),
        r);
  }
  addColumnForItem(windowModel) {
    let t = this._context.create(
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
    t.isPartOfGridWindow = true;
    t.background = this.background;
    t.color = this.color;
    t.spacing = this._useVerticalSpacing ? this._verticalSpacing : this._spacing;
    this.addListItem(t);
    t.addListItem(windowModel);
    return t;
  }
  removeColumnAt(e) {
    this.removeChildAt(e)?.dispose();
  }
  offsetGridItemsForwards(windowModel, t) {
    let numGridItems = this.numGridItems;
    let a = numGridItems - 1;
    let numColumns = this.numColumns;
    for (let i = 0; i < numColumns; i++) {
      let c = this.getListItemAt(i);
      if (c != null) {
        c.autoArrangeItems = false;
      }
    }
    if (numGridItems <= t) this.resolveColumnForNextItem(windowModel);
    else {
      if (this.numRows === 1) {
        let d = this.getGridItemAt(a);
        if (d != null) {
          this.resolveColumnForNextItem(d);
        }
        a -= 1;
      }
      for (; a >= t;) {
        let d = this.getGridItemAt(a);
        let rowNumberByItemIndex = this.getRowNumberByItemIndex(a + 1);
        let f = this.resolveColumnByIndex(a + 1);
        if (d != null && f != null) {
          f.addListItemAt(d, rowNumberByItemIndex);
        }
        a -= 1;
      }
      this.resolveColumnByIndex(t)?.addListItemAt(windowModel, Math.floor(t / this.numColumns));
    }
    let o = 0;
    for (let i = 0; i < this.numColumns; i++) {
      let c = this.getListItemAt(i);
      if (c != null) {
        c.autoArrangeItems = true;
        c.height = c.scrollableRegion.height;
        o = Math.max(o, c.height);
      }
    }
    this._container.height = o;
  }
  offsetGridItemsBackwards(e) {
    if (this.numColumns === 0) return null;
    let t = this.getRowNumberByItemIndex(e);
    let a = this.resolveColumnByIndex(e)?.removeListItemAt(t) ?? null;
    let numGridItems = this.numGridItems;
    let o = e;
    if (a == null) return null;
    for (let i = 0; i < this.numColumns; i++) {
      let f = this.getListItemAt(i);
      if (f != null) {
        f.autoArrangeItems = false;
      }
    }
    for (; o < numGridItems;) {
      t = this.getRowNumberByItemIndex(o);
      let c = this.getGridItemAt(o + 1);
      let f = this.resolveColumnByIndex(o);
      if (c != null && f != null) {
        f.addListItemAt(c, t);
      }
      o += 1;
    }
    let d = 0;
    for (let i = 0; i < this.numColumns; i++) {
      let f = this.getListItemAt(i);
      if (f != null) {
        f.autoArrangeItems = true;
        f.height = f.scrollableRegion.height;
        d = Math.max(d, f.height);
      }
    }
    this._container.height = d;
    return a;
  }
};
