var IconController = class extends WindowController {
  static {
    __name(this, "IconController");
  }
  get style() {
    return super.style;
  }
  set style(e) {
    super.style = e;
  }
  fitToSize() {
    let e = this.context;
    if (e === null) return;
    let t = e.getWindowFactory().getRendererByTypeAndStyle(WindowType.WINDOW_TYPE_ICON, this.style);
    if (!(t instanceof BitmapSkinRenderer)) return;
    let r = t.getLayoutByState(this.state);
    if (r === null) return;
    let a = r.width;
    let s = r.height;
    if (a !== this._modelWidth || s !== this._modelHeight) {
      this.setRectangle(this._x, this._y, a, s);
    }
  }
};
