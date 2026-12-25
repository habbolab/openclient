var activatorNullProcedure = __name((...unused) => {}, "nullProcedure");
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
    let previousActiveChild = this._activeChild;
    if (this._activeChild !== activeChild) {
      if (this._activeChild !== null && !this._activeChild.disposed) {
        this._activeChild.deactivate();
      }
      this._activeChild = activeChild;
      let activator = this;
      if (activator.getChildIndex(activeChild) !== activator.numChildren - 1) {
        activator.setChildIndex(activeChild, activator.numChildren - 1);
      }
    }
    return previousActiveChild;
  }
};
