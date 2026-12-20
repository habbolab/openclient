var DisplayObjectWrapperController = class extends WindowController {
  static {
    __name(this, "DisplayObjectWrapperController");
  }
  constructWindow(
    name,
    type,
    style,
    param,
    context,
    rectangle,
    parent,
    procedure,
    properties = null,
    tags = null,
    id = 0,
    dynamicStyle = "",
  ) {
    param &= ~WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT;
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
    this._pixelHitTestEnabled = false;
  }
  getGraphicContext(create) {
    if (create && !this._graphics) {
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
