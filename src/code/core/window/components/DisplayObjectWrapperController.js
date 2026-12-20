var DisplayObjectWrapperController = class extends WindowController {
  static {
    __name(this, "DisplayObjectWrapperController");
  }
  constructWindow(e, t, r, a, s, o, d, c, f = null, l = null, b = 0, _ = "") {
    a &= ~WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT;
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
    this._pixelHitTestEnabled = false;
  }
  getGraphicContext(e) {
    if (e && !this._graphics) {
      this._graphics = new GraphicContext(`GC {${this._name}}`, GraphicContext.GC_TYPE_CONTAINER, this.rectangle);
    }
    return this._graphics;
  }
  getDisplayObject() {
    return this.getGraphicContext(true).getDisplayObject();
  }
  setDisplayObject(displayObject) {
    this.getGraphicContext(true).setDisplayObject(displayObject);
  }
};
