var TabContextController = class TabContextController extends WindowController {
  static {
    __name(this, "TabContextController");
  }
  static TAG_TAB_CONTEXT_SELECTOR = "_SELECTOR";
  static TAG_TAB_CONTEXT_CONTENT = "_CONTENT";
  _selectorWindow = null;
  _contentContainer = null;
  _initialized = false;
  _selectorEventProcedure = __name(
    (windowEvent, windowModel) => this.selectorEventProc(windowEvent, windowModel),
    "_selectorEventProcedure",
  );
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
    let internalChildren = [];
    this.groupChildrenWithTag(WindowController.TAG_INTERNAL, internalChildren, -1);
    for (let child of internalChildren) {
      child.style = this._style;
      child.procedure = this._selectorEventProcedure;
    }
    this._initialized = true;
  }
  get numTabItems() {
    return this._selectorWindow?.numSelectables ?? 0;
  }
  addTabItem(tabButtonWindow) {
    return this.selector?.addSelectable(tabButtonWindow) ?? tabButtonWindow;
  }
  addTabItemAt(tabButtonWindow, index) {
    return this.selector?.addSelectableAt(tabButtonWindow, index) ?? tabButtonWindow;
  }
  removeTabItem(tabButtonWindow) {
    this.selector?.removeSelectable(tabButtonWindow);
  }
  getTabItemAt(index) {
    return this.selector?.getSelectableAt(index);
  }
  getTabItemByName(name) {
    return this.selector?.getSelectableByName(name);
  }
  getTabItemByID(id) {
    return this.selector?.getSelectableByID(id);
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
