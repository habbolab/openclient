var MadMoneyCatalogWidget = class extends CatalogWidget {
  constructor(window, catalog) {
    super(window);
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
  eventProc = __name((event) => {
    this._catalog?.windowManager.alert("TODO", "Fix in MadMoneyCatalogWidget.as", 0, this.onErrorAlertClose);
  }, "eventProc");
  onErrorAlertClose = __name((alertDialog, event) => {
    alertDialog?.dispose();
  }, "onErrorAlertClose");
};
