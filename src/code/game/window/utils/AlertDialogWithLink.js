var AlertDialogWithLink = class extends AlertDialog {
  static {
    __name(this, "AlertDialogWithLink");
  }
  _linkTitle = "";
  _linkUrl = "";
  constructor(e, t, r, a, s, o, d, c) {
    super(e, t, r, a, d, c, false);
    this.linkTitle = s;
    this.linkUrl = o;
  }
  dialogEventProc(e, t) {
    if (e.type === WindowMouseEvent.CLICK && t.name === "_alert_button_link") {
      HabboWebTools.navigateToURL(this._linkUrl, "_empty");
      return;
    }
    super.dialogEventProc(e, t);
  }
  set linkTitle(e) {
    this._linkTitle = e;
    let t = this._window?.findChildByTag("LINK");
    if (t != null) {
      t.caption = this._linkTitle;
    }
  }
  get linkTitle() {
    return this._linkTitle;
  }
  set linkUrl(e) {
    this._linkUrl = e;
  }
  get linkUrl() {
    return this._linkUrl;
  }
};
