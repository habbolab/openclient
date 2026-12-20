var ScaledWindowRegion = class extends RegionController {
  constructor(content, eventHandler, hitTestFunction) {
    super();
    this._hitTestFunction = hitTestFunction;
    if (!(content.context instanceof WindowContext)) throw new TypeError("Scaled content requires a WindowContext");
    this.constructWindow(
      `${content.name}_scaled`,
      WindowType.WINDOW_TYPE_REGION,
      0,
      WindowParam.WINDOW_PARAM_NULL,
      content.context,
      content.rectangle,
      null,
      eventHandler,
    );
  }
  static {
    __name(this, "ScaledWindowRegion");
  }
  getGraphicContext(create) {
    if (create && this._graphics == null) {
      this._graphics = new GraphicContext(`GC {${this._name}}`, GraphicContext.GC_TYPE_CONTAINER, this.rectangle);
      this._graphics.visible = this._visible;
    }
    return this._graphics;
  }
  groupParameterFilteredChildrenUnderPoint(point, result, parameter = 0) {
    if (this.visible && this._hitTestFunction(new FlashPoint(point.x - this.x, point.y - this.y))) {
      super.groupParameterFilteredChildrenUnderPoint(point, result, parameter >>> 0);
    }
  }
};
