var desktopNullProcedure = __name((...unused) => {}, "nullProcedure");
var DesktopController = class extends ActivatorController {
  static {
    __name(this, "DesktopController");
  }
  get _desktopSelf() {
    return this;
  }
  defaultProcedure = __name((...args) => {}, "defaultProcedure");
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
  getGraphicContext(create) {
    if (create && !this._desktopSelf._graphics) {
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
      procedure ?? desktopNullProcedure,
      properties,
      tags,
      id,
      dynamicStyle,
    );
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
  invalidate(region = null) {}
};
