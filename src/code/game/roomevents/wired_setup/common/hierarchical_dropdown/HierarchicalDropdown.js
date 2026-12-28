var HierarchicalDropdown = class HierarchicalDropdown {
  constructor(windowManager, onSelect = null, palette) {
    this._onSelect = onSelect;
    this.palette = palette;
    this.window = windowManager.buildFromXML(windowManager.assets.getAssetByName("hierarchical_dropdown_xml")?.content);
    this._popup = this.window.removeChild(this.window.findChildByName("popup"));
    this._columnTemplate = this._popup.removeChild(this._popup.findChildByName("column_template"));
    this._rowTemplate = this._popup.removeChild(this._popup.findChildByName("row_template"));
    if (palette) {
      let selectorBorder = this.window.findChildByName("selector_border");
      selectorBorder.style = palette.style + 5;
      selectorBorder.color = palette.field;
      this.selectionLabel.textColor = palette.ink;
      this.selectionLabel.etchingColor = 0;
      this.window.findChildByName("down_arrow").color = (4278190080 | palette.arrow) >>> 0;
      this._columnTemplate.style = palette.style + 5;
      this._columnTemplate.color = palette.field;
    }
    this.selector.addEventListener(WindowMouseEvent.CLICK, this.onSelectorClick);
  }
  static {
    __name(this, "HierarchicalDropdown");
  }
  static MAX_COLUMN_HEIGHT = 300;
  window;
  _popup;
  _columnTemplate;
  _rowTemplate;
  _columns = [];
  _options = [];
  _selectedPath = [];
  _watchedAncestors = [];
  _desktop = null;
  _displayStage = null;
  _caption = "";
  _enabled = true;
  _open = false;
  _disposed = false;
  setOptions(options) {
    let selectedValue = this.selectedValue;
    this.close();
    this._options = options;
    this.select(selectedValue);
  }
  select(value, notify = false) {
    this.close();
    let optionPath = value == null ? null : this.findOptionPath(this._options, value);
    this._selectedPath = optionPath ?? [];
    this.updateCaption();
    if (notify && optionPath) {
      this._onSelect?.(optionPath[optionPath.length - 1], optionPath.slice());
    }
    return optionPath != null;
  }
  findOptionPath(options, value) {
    for (let option of options) {
      if (!option.isBranch && option.value === value) return [option];
      if (option.isBranch) {
        let optionPath = this.findOptionPath(option.children, value);
        if (optionPath) return [option, ...optionPath];
      }
    }
    return null;
  }
  updateCaption() {
    this.selectionLabel.text = this._selectedPath.length
      ? this._selectedPath.map((option) => option.label).join(" > ")
      : this._caption;
  }
  onSelectorClick = __name(() => {
    if (this._open) {
      this.close();
    } else {
      this.open();
    }
  }, "onSelectorClick");
  open() {
    if (this._open || !this._enabled || !this.window.isEnabled() || !this._options.length || !this.isOnDesktop())
      return;
    let desktop = (this._desktop = this.window.desktop);
    desktop.addChild(this._popup);
    this._popup.rectangle = new FlashRectangle(0, 0, desktop.width, desktop.height);
    let flashRectangle = new FlashRectangle();
    let desktopRectangle = new FlashRectangle();
    this.window.getGlobalRectangle(flashRectangle);
    desktop.getGlobalRectangle(desktopRectangle);
    let column = this.showColumn(0, this._options, []);
    column.window.x = Math.max(
      0,
      Math.min(flashRectangle.left - desktopRectangle.left, desktop.width - column.window.width),
    );
    let columnY = flashRectangle.bottom - desktopRectangle.top;
    if (columnY + column.window.height > desktop.height) {
      columnY = flashRectangle.top - desktopRectangle.top - column.window.height;
    }
    column.window.y = Math.max(0, columnY);
    this._open = true;
    this._popup.visible = true;
    this._popup.activate();
    this.watchAncestors();
    this._displayStage = desktop.getDisplayObject().stage;
    this._displayStage?.addEventListener(FlashKeyboardEvent.KEY_DOWN, this.onKeyDown);
    this._displayStage?.addEventListener(FlashMouseEvent.MOUSE_DOWN, this.onStageMouseDownOverField);
  }
  showColumn(depth, options, path) {
    if (depth === this._columns.length) {
      let hierarchicalDropdownColumn = new HierarchicalDropdownColumn(this, this._columnTemplate, depth);
      this._columns.push(hierarchicalDropdownColumn);
      this._popup.addChild(hierarchicalDropdownColumn.window);
    }
    let column = this._columns[depth];
    let desktop = this._desktop;
    let columnWidth = Math.min(desktop.width, Math.max(180, Math.min(280, this.window.width)));
    column.show(
      options,
      path,
      this._rowTemplate,
      columnWidth,
      Math.min(HierarchicalDropdown.MAX_COLUMN_HEIGHT, desktop.height),
      this.selectedValue,
    );
    this._popup.setChildIndex(column.window, this._popup.numChildren - 1);
    return column;
  }
  expand(column, row) {
    this.clearColumnsFrom(column.depth + 1);
    if (!row.option.isBranch) return;
    let childColumn = this.showColumn(column.depth + 1, row.option.children, [...column.path, row.option]);
    let flashPoint = new FlashPoint();
    row.window.getGlobalPosition(flashPoint);
    this._popup.convertPointFromGlobalToLocalSpace(flashPoint);
    let childX = column.window.right - 1;
    let desktop = this._desktop;
    if (childX + childColumn.window.width > desktop.width) {
      childX = column.window.x - childColumn.window.width + 1;
    }
    childColumn.window.x = Math.max(0, childX);
    childColumn.window.y = Math.max(0, Math.min(flashPoint.y - 2, desktop.height - childColumn.window.height));
  }
  clearColumnsFrom(depth) {
    for (let i = this._columns.length - 1; i >= depth; i--) this._columns[i].clear();
  }
  choose(option, selectedPath) {
    this._selectedPath = selectedPath;
    this.updateCaption();
    this.close();
    this._onSelect?.(option, selectedPath.slice());
  }
  onStageMouseDownOverField = __name((event) => {
    let flashPoint = new FlashPoint(event.stageX, event.stageY);
    if (!(
      this.window.hitTestGlobalPoint(flashPoint) ||
      this._columns.some((column) => column.window.visible && column.window.hitTestGlobalPoint(flashPoint))
    )) {
      this.close();
    }
  }, "onStageMouseDownOverField");
  onKeyDown = __name((event) => {
    if (event.keyCode === Keyboard.ESCAPE) {
      event.stopPropagation();
      this.close();
    }
  }, "onKeyDown");
  isOnDesktop() {
    for (let ancestor = this.window; ancestor; ancestor = ancestor.parent) {
      if (!ancestor.visible || ancestor.disposed) return false;
      if (ancestor === this.window.desktop) return true;
    }
    return false;
  }
  watchAncestors() {
    for (let ancestor = this.window; ancestor; ancestor = ancestor.parent) {
      this._watchedAncestors.push(ancestor);
      ancestor.addEventListener(WindowEvent.WINDOW_EVENT_CHILD_VISIBILITY, this.onAncestorVisibilityChanged);
      ancestor.addEventListener(WindowEvent.WINDOW_EVENT_PARENT_REMOVED, this.onAncestorChanged);
      ancestor.addEventListener(WindowEvent.WINDOW_EVENT_DESTROY, this.onAncestorChanged);
      ancestor.addEventListener(WindowEvent.WINDOW_EVENT_RELOCATED, this.onAncestorChanged);
      ancestor.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onAncestorChanged);
    }
  }
  onAncestorVisibilityChanged = __name(() => {
    if (!this.isOnDesktop()) {
      this.close();
    }
  }, "onAncestorVisibilityChanged");
  onAncestorChanged = __name(() => {
    this.close();
  }, "onAncestorChanged");
  close() {
    if (this._open) {
      this._open = false;
      for (let ancestor of this._watchedAncestors) {
        ancestor.removeEventListener(WindowEvent.WINDOW_EVENT_CHILD_VISIBILITY, this.onAncestorVisibilityChanged);
        ancestor.removeEventListener(WindowEvent.WINDOW_EVENT_PARENT_REMOVED, this.onAncestorChanged);
        ancestor.removeEventListener(WindowEvent.WINDOW_EVENT_DESTROY, this.onAncestorChanged);
        ancestor.removeEventListener(WindowEvent.WINDOW_EVENT_RELOCATED, this.onAncestorChanged);
        ancestor.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onAncestorChanged);
      }
      this._watchedAncestors.length = 0;
      this._displayStage?.removeEventListener(FlashKeyboardEvent.KEY_DOWN, this.onKeyDown);
      this._displayStage?.removeEventListener(FlashMouseEvent.MOUSE_DOWN, this.onStageMouseDownOverField);
      this._displayStage = null;
      this.clearColumnsFrom(0);
      this._popup.visible = false;
      this._popup.deactivate();
    }
  }
  resizeToWidth(width) {
    this.close();
    this.window.width = width;
  }
  set caption(caption) {
    this._caption = caption;
    this.updateCaption();
  }
  set enabled(enabled) {
    if (!enabled) {
      this.close();
    }
    this._enabled = enabled;
    WindowUtils.disableSection(this.window, !enabled);
  }
  get enabled() {
    return this._enabled;
  }
  get isOpen() {
    return this._open;
  }
  get selectedValue() {
    return this._selectedPath.at(-1)?.value ?? null;
  }
  get selectedPath() {
    return this._selectedPath.slice();
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this.close();
      this.selector.removeEventListener(WindowMouseEvent.CLICK, this.onSelectorClick);
      for (let column of this._columns) column.dispose();
      this._popup.dispose();
      this._columnTemplate.dispose();
      this._rowTemplate.dispose();
      this.window.dispose();
      this._columns.length = 0;
      this._options = [];
      this._selectedPath = [];
      this._desktop = null;
      this._onSelect = null;
      this._disposed = true;
    }
  }
  get selector() {
    return this.window.findChildByName("selector");
  }
  get selectionLabel() {
    return this.window.findChildByName("selection_label");
  }
};
