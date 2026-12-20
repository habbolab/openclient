var NuxOfferOldUserView = class {
  static {
    __name(this, "NuxOfferOldUserView");
  }
  _frame = null;
  _component;
  constructor(component) {
    this._component = component;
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
    let assetByName = this._component?.assets.getAssetByName("nux_offer_old_user_xml");
    this._frame = this._component?.windowManager.buildFromXML(assetByName?.content);
    if (this._frame == null) throw new Error("Failed to construct window from XML!");
    this._frame.center();
    let childByTag = this._frame.findChildByTag("close");
    let childByName = this._frame.findChildByName("btnSkip");
    let childByName2 = this._frame.findChildByName("btnGo");
    if (childByTag != null) {
      childByTag.visible = false;
    }
    childByName?.addEventListener(WindowMouseEvent.CLICK, this.onReject);
    childByName2?.addEventListener(WindowMouseEvent.CLICK, this.onVerify);
  }
  onClose = __name((event) => {
    this.hide();
  }, "onClose");
  onVerify = __name((event) => {
    this._component?.onVerify();
    this.hide();
  }, "onVerify");
  onReject = __name((event) => {
    this._component?.onReject();
  }, "onReject");
};
