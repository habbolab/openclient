var ScaledWindowRegion = class extends RegionController {
  constructor(t, r, hitTestFunction) {
    super();
    this._hitTestFunction = hitTestFunction;
    if (!(t.context instanceof WindowContext)) throw new TypeError("Scaled content requires a WindowContext");
    this.constructWindow(
      `${t.name}_scaled`,
      WindowType.WINDOW_TYPE_REGION,
      0,
      WindowParam.WINDOW_PARAM_NULL,
      t.context,
      t.rectangle,
      null,
      r,
    );
  }
  static {
    __name(this, "ScaledWindowRegion");
  }
  getGraphicContext(t) {
    if (t && this._graphics == null) {
      this._graphics = new GraphicContext(`GC {${this._name}}`, GraphicContext.GC_TYPE_CONTAINER, this.rectangle);
      this._graphics.visible = this._visible;
    }
    return this._graphics;
  }
  groupParameterFilteredChildrenUnderPoint(t, r, a = 0) {
    if (this.visible && this._hitTestFunction(new FlashPoint(t.x - this.x, t.y - this.y))) {
      super.groupParameterFilteredChildrenUnderPoint(t, r, a >>> 0);
    }
  }
};
