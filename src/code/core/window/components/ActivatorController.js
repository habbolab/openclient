var activatorNullProcedure = __name((...i) => {}, "nullProcedure");
var ActivatorController = class extends ContainerController {
  static {
    __name(this, "ActivatorController");
  }
  _activeChild = null;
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
      procedure ?? activatorNullProcedure,
      properties,
      tags,
      id,
      dynamicStyle,
    );
  }
  update(windowController, windowEvent) {
    if (windowEvent.type === WindowEvent.WINDOW_EVENT_CHILD_ACTIVATED) this.setActiveChild(windowController);
    else if (windowEvent.type === WindowEvent.WINDOW_EVENT_PARENT_ACTIVATED) return true;
    return super.update(windowController, windowEvent);
  }
  getActiveChild() {
    return this._activeChild;
  }
  setActiveChild(activeChild) {
    let activator = this;
    if (activeChild.parent !== activator)
      for (;;) {
        let parent = activeChild.parent;
        if (parent === null) throw new Error("Window passed to activator is not a child!");
        activeChild = parent;
        if (activeChild.parent === activator) break;
      }
    let activeChild2 = this._activeChild;
    if (this._activeChild !== activeChild) {
      if (this._activeChild !== null && !this._activeChild.disposed) {
        this._activeChild.deactivate();
      }
      this._activeChild = activeChild;
      let a = this;
      if (a.getChildIndex(activeChild) !== a.numChildren - 1) {
        a.setChildIndex(activeChild, a.numChildren - 1);
      }
    }
    return activeChild2;
  }
};
