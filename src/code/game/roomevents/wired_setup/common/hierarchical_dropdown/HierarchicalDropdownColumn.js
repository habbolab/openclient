var HierarchicalDropdownColumn = class {
  constructor(dropdown, template, depth) {
    this._dropdown = dropdown;
    this.depth = depth;
    this.window = template.clone();
    if (dropdown.palette) {
      this.nodes.findChildByTag("_SCROLLBAR").style = dropdown.palette.style;
    }
    this.nodes.scrollableWindow.addEventListener(WindowEvent.WINDOW_EVENT_SCROLL, this.onScroll);
  }
  static {
    __name(this, "HierarchicalDropdownColumn");
  }
  window;
  _rows = [];
  _path = [];
  _hovered = null;
  _disposed = false;
  get palette() {
    return this._dropdown.palette;
  }
  show(options, path, rowTemplate, width, maxHeight, selectedValue) {
    this.clear();
    this._path = path;
    this.window.width = width;
    let nodes = this.nodes;
    nodes.width = width - 4;
    nodes.height = Math.min(options.length * rowTemplate.height, Math.max(rowTemplate.height, maxHeight - 4));
    this.window.height = nodes.height + 4;
    nodes.autoArrangeItems = false;
    for (let [index, option] of options.entries()) {
      let row = HierarchicalDropdownRow.obtain(
        rowTemplate,
        this,
        option,
        index,
        selectedValue != null && option.value === selectedValue,
      );
      this._rows.push(row);
      nodes.addListItem(row.window);
    }
    nodes.autoArrangeItems = true;
    nodes.scrollV = 0;
    if (!nodes.isScrollBarVisible) {
      nodes.scrollableWindow.width = nodes.width;
    }
    nodes.arrangeListItems();
    for (let row of this._rows) row.resizeToWidth(nodes.scrollableWindow.width);
    this.window.visible = true;
  }
  hover(hovered) {
    if (this._hovered !== hovered) {
      if (this._hovered) {
        this._hovered.hovered = false;
      }
      this._hovered = hovered;
      hovered.hovered = true;
      this._dropdown.expand(this, hovered);
    }
  }
  choose(row) {
    if (row.option.isBranch) {
      this.hover(row);
    } else {
      if (row.option.value != null) {
        this._dropdown.choose(row.option, [...this._path, row.option]);
      }
    }
  }
  onScroll = __name(() => {
    if (this._hovered) {
      this._hovered.hovered = false;
      this._hovered = null;
      this._dropdown.clearColumnsFrom(this.depth + 1);
    }
  }, "onScroll");
  clear() {
    let nodes = this.nodes;
    nodes.autoArrangeItems = false;
    for (let row of this._rows) {
      nodes.removeListItem(row.window);
      row.recycle();
    }
    nodes.autoArrangeItems = true;
    this._rows.length = 0;
    this._hovered = null;
    this._path = [];
    this.window.visible = false;
  }
  dispose() {
    if (!this._disposed) {
      this.clear();
      this.nodes.scrollableWindow.removeEventListener(WindowEvent.WINDOW_EVENT_SCROLL, this.onScroll);
      this.window.dispose();
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get path() {
    return this._path;
  }
  get nodes() {
    return this.window.findChildByName("nodes");
  }
};
