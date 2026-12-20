var TabContextController = class TabContextController extends WindowController {
  static {
    __name(this, "TabContextController");
  }
  static TAG_TAB_CONTEXT_SELECTOR = "_SELECTOR";
  static TAG_TAB_CONTEXT_CONTENT = "_CONTENT";
  _selectorWindow = null;
  _contentContainer = null;
  _initialized = false;
  _selectorEventProcedure = __name((e, t) => this.selectorEventProc(e, t), "_selectorEventProcedure");
  get selector() {
    if (this._selectorWindow === null) {
      this._selectorWindow = this.findChildByTag(TabContextController.TAG_TAB_CONTEXT_SELECTOR);
      if (this._selectorWindow !== null) {
        this._selectorWindow.procedure = this._selectorEventProcedure;
      }
    }
    return this._selectorWindow;
  }
  get container() {
    if (this._contentContainer === null) {
      this._contentContainer = this.findChildByTag(TabContextController.TAG_TAB_CONTEXT_CONTENT);
    }
    return this._contentContainer;
  }
  get iterator() {
    let selector = this.selector;
    return this._initialized && selector !== null ? selector.iterator : new ContainerIterator(this);
  }
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
    let u = [];
    this.groupChildrenWithTag(WindowController.TAG_INTERNAL, u, -1);
    for (let p of u) {
      p.style = this._style;
      p.procedure = this._selectorEventProcedure;
    }
    this._initialized = true;
  }
  get numTabItems() {
    return this._selectorWindow?.numSelectables ?? 0;
  }
  addTabItem(tabButtonWindow) {
    return this.selector?.addSelectable(tabButtonWindow) ?? tabButtonWindow;
  }
  addTabItemAt(tabButtonWindow, t) {
    return this.selector?.addSelectableAt(tabButtonWindow, t) ?? tabButtonWindow;
  }
  removeTabItem(tabButtonWindow) {
    this.selector?.removeSelectable(tabButtonWindow);
  }
  getTabItemAt(e) {
    return this.selector?.getSelectableAt(e);
  }
  getTabItemByName(e) {
    return this.selector?.getSelectableByName(e);
  }
  getTabItemByID(e) {
    return this.selector?.getSelectableByID(e);
  }
  getTabItemIndex(tabButtonWindow) {
    return this.selector?.getSelectableIndex(tabButtonWindow) ?? -1;
  }
  selectorEventProc(windowEvent, windowModel) {
    if (windowEvent.type === WindowEvent.WINDOW_EVENT_SELECTED) {
      this.notifyEventListeners(windowEvent);
    }
  }
};
