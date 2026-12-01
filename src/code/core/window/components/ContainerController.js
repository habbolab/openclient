var ContainerController = class extends WindowController {
  static {
    __name(this, "ContainerController");
  }
  get _containerSelf() {
    return this;
  }
  get _interactiveSelf() {
    return this;
  }
  get iterator() {
    return new ContainerIterator(this);
  }
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    super.constructWindow(e, t, r, a, s, o, d, c ?? void 0, f ?? void 0, l ?? void 0, b, _);
    this._containerSelf._pixelHitTestEnabled =
      this._containerSelf._background ||
      this._interactiveSelf.testParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR) ||
      !this._interactiveSelf.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT);
  }
  getGraphicContext(e) {
    if (e && !this._containerSelf._graphics) {
      this._containerSelf._graphics = new GraphicContext(
        `GC {${this._containerSelf._name}}`,
        this._interactiveSelf.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)
          ? GraphicContext.GC_TYPE_CONTAINER
          : GraphicContext.GC_TYPE_BITMAP,
        this._containerSelf.rectangle,
      );
      this._containerSelf._graphics.visible = this._containerSelf._visible;
    }
    return this._containerSelf._graphics;
  }
};
