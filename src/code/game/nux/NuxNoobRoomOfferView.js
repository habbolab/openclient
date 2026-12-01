var NuxNoobRoomOfferView = class {
  static {
    __name(this, "NuxNoobRoomOfferView");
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
  show() {
    if (this._frame != null) return;
    let e = this._component?.assets.getAssetByName("nux_noob_room_offer_xml");
    this._frame = this._component?.windowManager.buildFromXML(e?.content);
    if (this._frame == null) throw new Error("Failed to construct window from XML!");
    this._frame.x = 20;
    this._frame.y = 20;
    let t = this._frame.findChildByName("btnGo");
    let r = this._frame.findChildByTag("close");
    t?.addEventListener(WindowMouseEvent.CLICK, this.onGo);
    r?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
  }
  onGo = __name((e) => {
    this._component?.context.createLinkEvent("navigator/goto/predefined_noob_lobby");
  }, "onGo");
  onClose = __name((e) => {
    this._component?.destroyNoobRoomOfferView();
  }, "onClose");
};
