var activatorNullProcedure = __name((...i) => {}, "nullProcedure");
var ActivatorController = class extends ContainerController {
  static {
    __name(this, "ActivatorController");
  }
  _activeChild = null;
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    super.constructWindow(e, t, r, a, s, o, d, c ?? activatorNullProcedure, f, l, b, _);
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
    let t = this;
    if (activeChild.parent !== t)
      for (;;) {
        let parent = activeChild.parent;
        if (parent === null) throw new Error("Window passed to activator is not a child!");
        activeChild = parent;
        if (activeChild.parent === t) break;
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
