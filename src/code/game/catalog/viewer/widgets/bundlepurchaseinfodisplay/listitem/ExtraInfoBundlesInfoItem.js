var ExtraInfoBundlesInfoItem = class extends ExtraInfoListItem {
  constructor(t, r, a, s) {
    super(t, r, a, ExtraInfoListItem.ALIGN_OVERLAY, true);
    this._catalog = s;
  }
  static {
    __name(this, "ExtraInfoBundlesInfoItem");
  }
  _window = null;
  getRenderedWindow() {
    if (this._window == null) {
      this._window = this._catalog.utils.createWindow("bundlesInfoItem");
      if (this._window != null) {
        this._window.procedure = this.windowProcedure;
      }
    }
    return this._window;
  }
  windowProcedure = __name((t, r) => {
    if (t.type === WindowMouseEvent.CLICK) {
      this._widget?.events?.dispatchEvent?.(
        new CatalogWidgetBundleDisplayExtraInfoEvent(
          CatalogWidgetBundleDisplayExtraInfoEvent.ITEM_CLICKED,
          this.data,
          this.id,
        ),
      );
    }
  }, "windowProcedure");
};
