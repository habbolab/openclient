var NuxNoobRoomOfferView = class {
  static {
    __name(this, "NuxNoobRoomOfferView");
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
  show() {
    if (this._frame != null) return;
    let noobRoomOfferXml = this._component?.assets.getAssetByName("nux_noob_room_offer_xml");
    this._frame = this._component?.windowManager.buildFromXML(noobRoomOfferXml?.content);
    if (this._frame == null) throw new Error("Failed to construct window from XML!");
    this._frame.x = 20;
    this._frame.y = 20;
    let buttonGo = this._frame.findChildByName("btnGo");
    let close = this._frame.findChildByTag("close");
    buttonGo?.addEventListener(WindowMouseEvent.CLICK, this.onGo);
    close?.addEventListener(WindowMouseEvent.CLICK, this.onClose);
  }
  onGo = __name((event) => {
    this._component?.context.createLinkEvent("navigator/goto/predefined_noob_lobby");
  }, "onGo");
  onClose = __name((event) => {
    this._component?.destroyNoobRoomOfferView();
  }, "onClose");
};
