var NuxOfferOldUserView = class {
  static {
    __name(this, "NuxOfferOldUserView");
  }
  _frame = null;
  _component;
  constructor(e) {
    this._component = e;
    this.show();
  }
  dispose() {
    this._frame?.dispose();
    this._frame = null;
    this._component = null;
  }
  hide() {
    this._component?.destroyNuxOfferView();
  }
  show() {
    if (this._frame != null) return;
    let e = this._component?.assets.getAssetByName("nux_offer_old_user_xml");
    this._frame = this._component?.windowManager.buildFromXML(e?.content);
    if (this._frame == null) throw new Error("Failed to construct window from XML!");
    this._frame.center();
    let t = this._frame.findChildByTag("close");
    let r = this._frame.findChildByName("btnSkip");
    let a = this._frame.findChildByName("btnGo");
    if (t != null) {
      t.visible = false;
    }
    r?.addEventListener(WindowMouseEvent.CLICK, this.onReject);
    a?.addEventListener(WindowMouseEvent.CLICK, this.onVerify);
  }
  onClose = __name((e) => {
    this.hide();
  }, "onClose");
  onVerify = __name((e) => {
    this._component?.onVerify();
    this.hide();
  }, "onVerify");
  onReject = __name((e) => {
    this._component?.onReject();
  }, "onReject");
};
