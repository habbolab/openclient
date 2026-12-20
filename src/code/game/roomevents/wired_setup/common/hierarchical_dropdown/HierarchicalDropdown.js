var HierarchicalDropdown = class HierarchicalDropdown {
  constructor(e, onSelect = null) {
    this._onSelect = onSelect;
    this.window = e.buildFromXML(e.assets.getAssetByName("hierarchical_dropdown_xml")?.content);
    this._popup = this.window.removeChild(this.window.findChildByName("popup"));
    this._columnTemplate = this._popup.removeChild(this._popup.findChildByName("column_template"));
    this._rowTemplate = this._popup.removeChild(this._popup.findChildByName("row_template"));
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
  select(e, t = false) {
    this.close();
    let r = e == null ? null : this.findOptionPath(this._options, e);
    this._selectedPath = r ?? [];
    this.updateCaption();
    if (t && r) {
      this._onSelect?.(r[r.length - 1], r.slice());
    }
    return r != null;
  }
  findOptionPath(e, t) {
    for (let r of e) {
      if (!r.isBranch && r.value === t) return [r];
      if (r.isBranch) {
        let optionPath = this.findOptionPath(r.children, t);
        if (optionPath) return [r, ...optionPath];
      }
    }
    return null;
  }
  updateCaption() {
    this.selectionLabel.text = this._selectedPath.length
      ? this._selectedPath.map((e) => e.label).join(" > ")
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
    let e = (this._desktop = this.window.desktop);
    e.addChild(this._popup);
    this._popup.rectangle = new FlashRectangle(0, 0, e.width, e.height);
    let flashRectangle = new FlashRectangle();
    let flashRectangle2 = new FlashRectangle();
    this.window.getGlobalRectangle(flashRectangle);
    e.getGlobalRectangle(flashRectangle2);
    let a = this.showColumn(0, this._options, []);
    a.window.x = Math.max(0, Math.min(flashRectangle.left - flashRectangle2.left, e.width - a.window.width));
    let s = flashRectangle.bottom - flashRectangle2.top;
    if (s + a.window.height > e.height) {
      s = flashRectangle.top - flashRectangle2.top - a.window.height;
    }
    a.window.y = Math.max(0, s);
    this._open = true;
    this._popup.visible = true;
    this._popup.activate();
    this.watchAncestors();
    this._displayStage = e.getDisplayObject().stage;
    this._displayStage?.addEventListener(FlashKeyboardEvent.KEY_DOWN, this.onKeyDown);
    this._displayStage?.addEventListener(FlashMouseEvent.MOUSE_DOWN, this.onStageMouseDownOverField);
  }
  showColumn(e, t, r) {
    if (e === this._columns.length) {
      let hierarchicalDropdownColumn = new HierarchicalDropdownColumn(this, this._columnTemplate, e);
      this._columns.push(hierarchicalDropdownColumn);
      this._popup.addChild(hierarchicalDropdownColumn.window);
    }
    let a = this._columns[e];
    let desktop = this._desktop;
    let o = Math.min(desktop.width, Math.max(180, Math.min(280, this.window.width)));
    a.show(
      t,
      r,
      this._rowTemplate,
      o,
      Math.min(HierarchicalDropdown.MAX_COLUMN_HEIGHT, desktop.height),
      this.selectedValue,
    );
    this._popup.setChildIndex(a.window, this._popup.numChildren - 1);
    return a;
  }
  expand(e, t) {
    this.clearColumnsFrom(e.depth + 1);
    if (!t.option.isBranch) return;
    let r = this.showColumn(e.depth + 1, t.option.children, [...e.path, t.option]);
    let flashPoint = new FlashPoint();
    t.window.getGlobalPosition(flashPoint);
    this._popup.convertPointFromGlobalToLocalSpace(flashPoint);
    let s = e.window.right - 1;
    let desktop = this._desktop;
    if (s + r.window.width > desktop.width) {
      s = e.window.x - r.window.width + 1;
    }
    r.window.x = Math.max(0, s);
    r.window.y = Math.max(0, Math.min(flashPoint.y - 2, desktop.height - r.window.height));
  }
  clearColumnsFrom(e) {
    for (let i = this._columns.length - 1; i >= e; i--) this._columns[i].clear();
  }
  choose(e, selectedPath) {
    this._selectedPath = selectedPath;
    this.updateCaption();
    this.close();
    this._onSelect?.(e, selectedPath.slice());
  }
  onStageMouseDownOverField = __name((e) => {
    let flashPoint = new FlashPoint(e.stageX, e.stageY);
    if (!(
      this.window.hitTestGlobalPoint(flashPoint) ||
      this._columns.some((r) => r.window.visible && r.window.hitTestGlobalPoint(flashPoint))
    )) {
      this.close();
    }
  }, "onStageMouseDownOverField");
  onKeyDown = __name((e) => {
    if (e.keyCode === Keyboard.ESCAPE) {
      e.stopPropagation();
      this.close();
    }
  }, "onKeyDown");
  isOnDesktop() {
    for (let e = this.window; e; e = e.parent) {
      if (!e.visible || e.disposed) return false;
      if (e === this.window.desktop) return true;
    }
    return false;
  }
  watchAncestors() {
    for (let e = this.window; e; e = e.parent) {
      this._watchedAncestors.push(e);
      e.addEventListener(WindowEvent.WINDOW_EVENT_CHILD_VISIBILITY, this.onAncestorVisibilityChanged);
      e.addEventListener(WindowEvent.WINDOW_EVENT_PARENT_REMOVED, this.onAncestorChanged);
      e.addEventListener(WindowEvent.WINDOW_EVENT_DESTROY, this.onAncestorChanged);
      e.addEventListener(WindowEvent.WINDOW_EVENT_RELOCATED, this.onAncestorChanged);
      e.addEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onAncestorChanged);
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
      for (let e of this._watchedAncestors) {
        e.removeEventListener(WindowEvent.WINDOW_EVENT_CHILD_VISIBILITY, this.onAncestorVisibilityChanged);
        e.removeEventListener(WindowEvent.WINDOW_EVENT_PARENT_REMOVED, this.onAncestorChanged);
        e.removeEventListener(WindowEvent.WINDOW_EVENT_DESTROY, this.onAncestorChanged);
        e.removeEventListener(WindowEvent.WINDOW_EVENT_RELOCATED, this.onAncestorChanged);
        e.removeEventListener(WindowEvent.WINDOW_EVENT_RESIZED, this.onAncestorChanged);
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
  resizeToWidth(e) {
    this.close();
    this.window.width = e;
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
      for (let e of this._columns) e.dispose();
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
