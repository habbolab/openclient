var RedeemItemCodeCatalogWidget = class extends CatalogWidget {
  constructor(window, catalog) {
    super(window);
    this._catalog = catalog;
  }
  static {
    __name(this, "RedeemItemCodeCatalogWidget");
  }
  _redeemButton = null;
  _voucherCodeInput = null;
  dispose() {
    this._redeemButton?.removeEventListener?.(WindowMouseEvent.CLICK, this.onRedeem);
    this._voucherCodeInput?.removeEventListener?.(
      WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN,
      this.windowKeyEventProcessor,
    );
    this._redeemButton = null;
    this._voucherCodeInput = null;
    this._catalog = null;
    super.dispose();
  }
  init() {
    return super.init()
      ? ((this._redeemButton = this.window?.findChildByName("redeem")),
        this._redeemButton?.addEventListener?.(WindowMouseEvent.CLICK, this.onRedeem),
        (this._voucherCodeInput = this.window?.findChildByName("voucher_code")),
        this._voucherCodeInput?.addEventListener?.(
          WindowKeyboardEvent.WINDOW_EVENT_KEY_DOWN,
          this.windowKeyEventProcessor,
        ),
        true)
      : false;
  }
  onRedeem = __name((event) => {
    this.redeem();
  }, "onRedeem");
  windowKeyEventProcessor = __name((event, target) => {
    let keyEvent = event;
    if (keyEvent?.charCode === 13 || keyEvent?.keyCode === 13) {
      this.redeem();
    }
  }, "windowKeyEventProcessor");
  redeem() {
    let voucherCode = this.window?.findChildByName("voucher_code");
    if (voucherCode == null) return;
    let caption = voucherCode.caption;
    if (caption.length > 0) {
      this._catalog?.redeemVoucher(caption);
      voucherCode.caption = "";
      return;
    }
    this._catalog?.windowManager.alert(
      "${catalog.voucher.empty.title}",
      "${catalog.voucher.empty.desc}",
      0,
      this.onErrorAlertClose,
    );
  }
  onErrorAlertClose = __name((alert, event) => {
    alert?.dispose();
  }, "onErrorAlertClose");
};
