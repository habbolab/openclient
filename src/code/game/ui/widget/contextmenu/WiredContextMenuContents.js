var WiredContextMenuContents = class {
  static {
    __name(this, "WiredContextMenuContents");
  }
  window;
  _template;
  _items;
  _rows = [];
  constructor(widget) {
    let content = widget.assets?.getAssetByName("wired_context_menu")?.content;
    this.window = widget.windowManager.buildFromXML(content);
    this._template = this.window.findChildByName("item_template");
    this._template.parent = null;
    this._items = this.window.findChildByName("items");
    this._items.autoHideScrollBar = true;
  }
  initialize(title, menuItems, onItemClick, onBack, backCaption) {
    this.clear();
    let title2 = this.window.findChildByName("title");
    let border = this.window.findChildByName("border");
    let items = this._items;
    title2.autoSize = TextFieldAutoSize.NONE;
    title2.wordWrap = false;
    title2.text = title;
    let titleWidth = Math.ceil(title2.textWidth) + 4 + title2.x * 2;
    let onClick = __name((optionId) => {
      if (optionId === 0) {
        onBack?.();
      } else {
        onItemClick(optionId);
      }
    }, "click");
    for (let menuItem of menuItems) this.addRow(menuItem.id, menuItem.name, menuItem.enabled, onClick);
    if (onBack != null) {
      this.addRow(0, backCaption, true, onClick);
    }
    let maxRowWidth = this._rows.reduce((maxWidth, row) => Math.max(maxWidth, row._r5ea3087cf3bbf5), 0);
    let fitWidth = __name(
      (extraWidth) => Math.max(107, Math.min(198, Math.max(titleWidth, maxRowWidth + items.x * 2 + extraWidth))),
      "_i5006ec67e9a732",
    );
    border.width = fitWidth(0);
    items.width = border.width - items.x * 2;
    items.height = Math.min(360, this._rf4732f05d2968d(items.width));
    if (items.isScrollBarVisible) {
      border.width = fitWidth(items.width - items.visibleRegion.width);
      items.width = border.width - items.x * 2;
    }
    items.height = Math.min(360, this._rf4732f05d2968d(items.visibleRegion.width));
    title2.wordWrap = true;
    title2.autoSize = TextFieldAutoSize.CENTER;
    title2.text = title;
    items.y = Math.max(28, title2.y + title2.height + 5);
    this.window.findChildByName("title_separator").y = items.y - 1;
    border.height = items.y + items.height + 22;
    items.scrollV = 0;
  }
  _rf4732f05d2968d(width) {
    let totalHeight = Math.max(0, this._rows.length - 1) * this._items.spacing;
    for (let row of this._rows) {
      row.resizeToWidth(width);
      totalHeight += row.window.height;
    }
    return totalHeight;
  }
  addRow(id, name, enabled, onClick) {
    let row = WiredContextMenuButton._r75a476729c5627(this._template);
    row.initialize(id, name, enabled, onClick);
    this._rows.push(row);
    this._items.addListItem(row.window);
  }
  clear() {
    for (let row of this._rows) {
      this._items.removeListItem(row.window);
      row.recycle();
    }
    this._rows.length = 0;
  }
  dispose() {
    if (!this.window.disposed) {
      this.clear();
      this._template.dispose();
      this.window.dispose();
    }
  }
};
