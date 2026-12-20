var desktopNullProcedure = __name((...i) => {}, "nullProcedure");
var DesktopController = class extends ActivatorController {
  static {
    __name(this, "DesktopController");
  }
  get _desktopSelf() {
    return this;
  }
  defaultProcedure = __name((...e) => {}, "defaultProcedure");
  get mouseX() {
    return this.getDisplayObject().stage?.mouseX ?? 0;
  }
  get mouseY() {
    return this.getDisplayObject().stage?.mouseY ?? 0;
  }
  set parent(windowModel) {
    throw new Error("Desktop window doesn't have parent!");
  }
  get parent() {
    return super.parent;
  }
  set procedure(callback) {
    this._desktopSelf._procedure = callback ?? this.defaultProcedure;
  }
  get procedure() {
    return super.procedure;
  }
  get host() {
    return this;
  }
  get desktop() {
    return this;
  }
  getGraphicContext(e) {
    if (e && !this._desktopSelf._graphics) {
      this._desktopSelf._graphics = new GraphicContext(
        `GC {${this._desktopSelf._name}}`,
        GraphicContext.GC_TYPE_DESKTOP,
        this._desktopSelf.rectangle,
      );
      this._desktopSelf._graphics.visible = true;
      this._desktopSelf._graphics.mouseEnabled = true;
      this._desktopSelf._graphics.doubleClickEnabled = true;
    }
    return this._desktopSelf._graphics ?? null;
  }
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    super.constructWindow(e, t, r, a, s, o, d, c ?? desktopNullProcedure, f, l, b, _);
    this._desktopSelf._procedure = this.defaultProcedure;
  }
  getActiveWindow() {
    return this.getActiveChild();
  }
  setActiveWindow(windowModel) {
    return this.setActiveChild(windowModel);
  }
  getDisplayObject() {
    return this.getGraphicContext(true);
  }
  setDisplayObject(displayObject) {
    this.getGraphicContext(true)?.setDisplayObject(displayObject);
  }
  invalidate(e = null) {}
};
