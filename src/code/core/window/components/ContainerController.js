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
      procedure ?? void 0,
      properties ?? void 0,
      tags ?? void 0,
      id,
      dynamicStyle,
    );
    this._containerSelf._pixelHitTestEnabled =
      this._containerSelf._background ||
      this._interactiveSelf.testParamFlag(WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR) ||
      !this._interactiveSelf.testParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT);
  }
  getGraphicContext(create) {
    if (create && !this._containerSelf._graphics) {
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
