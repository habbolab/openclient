var activatorNullProcedure = __name((...i) => {}, "nullProcedure");
var ActivatorController = class extends ContainerController {
  static {
    __name(this, "ActivatorController");
  }
  _activeChild = null;
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    super.constructWindow(e, t, r, a, s, o, d, c ?? activatorNullProcedure, f, l, b, _);
  }
  update(e, t) {
    if (t.type === WindowEvent.WINDOW_EVENT_CHILD_ACTIVATED) this.setActiveChild(e);
    else if (t.type === WindowEvent.WINDOW_EVENT_PARENT_ACTIVATED) return true;
    return super.update(e, t);
  }
  getActiveChild() {
    return this._activeChild;
  }
  setActiveChild(e) {
    let t = this;
    if (e.parent !== t)
      for (;;) {
        let a = e.parent;
        if (a === null) throw new Error("Window passed to activator is not a child!");
        e = a;
        if (e.parent === t) break;
      }
    let r = this._activeChild;
    if (this._activeChild !== e) {
      if (this._activeChild !== null && !this._activeChild.disposed) {
        this._activeChild.deactivate();
      }
      this._activeChild = e;
      let a = this;
      if (a.getChildIndex(e) !== a.numChildren - 1) {
        a.setChildIndex(e, a.numChildren - 1);
      }
    }
    return r;
  }
};
