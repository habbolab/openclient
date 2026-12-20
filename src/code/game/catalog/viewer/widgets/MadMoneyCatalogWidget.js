var MadMoneyCatalogWidget = class extends CatalogWidget {
  constructor(t, catalog) {
    super(t);
    this._catalog = catalog;
  }
  static {
    __name(this, "MadMoneyCatalogWidget");
  }
  _madMoneyButton = null;
  dispose() {
    this._madMoneyButton?.removeEventListener?.(WindowMouseEvent.CLICK, this.eventProc);
    this._madMoneyButton = null;
    this._catalog = null;
    super.dispose();
  }
  init() {
    return super.init() ? ((this._madMoneyButton = this.window?.findChildByName("ctlg_madmoney_button")), true) : false;
  }
  eventProc = __name((t) => {
    this._catalog?.windowManager.alert("TODO", "Fix in MadMoneyCatalogWidget.as", 0, this.onErrorAlertClose);
  }, "eventProc");
  onErrorAlertClose = __name((t, r) => {
    t?.dispose();
  }, "onErrorAlertClose");
};
