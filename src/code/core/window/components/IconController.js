var IconController = class extends WindowController {
  static {
    __name(this, "IconController");
  }
  get style() {
    return super.style;
  }
  set style(style) {
    super.style = style;
  }
  fitToSize() {
    let context = this.context;
    if (context === null) return;
    let rendererByTypeAndStyle = context
      .getWindowFactory()
      .getRendererByTypeAndStyle(WindowType.WINDOW_TYPE_ICON, this.style);
    if (!(rendererByTypeAndStyle instanceof BitmapSkinRenderer)) return;
    let layoutByState = rendererByTypeAndStyle.getLayoutByState(this.state);
    if (layoutByState === null) return;
    let width = layoutByState.width;
    let height = layoutByState.height;
    if (width !== this._modelWidth || height !== this._modelHeight) {
      this.setRectangle(this._x, this._y, width, height);
    }
  }
};
