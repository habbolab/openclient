var AlertDialogWithLink = class extends AlertDialog {
  static {
    __name(this, "AlertDialogWithLink");
  }
  _linkTitle = "";
  _linkUrl = "";
  constructor(windowManagerComponent, xml, title, summary, linkTitle, linkUrl, flags, callback) {
    super(windowManagerComponent, xml, title, summary, flags, callback, false);
    this.linkTitle = linkTitle;
    this.linkUrl = linkUrl;
  }
  dialogEventProc(windowEvent, windowModel) {
    if (windowEvent.type === WindowMouseEvent.CLICK && windowModel.name === "_alert_button_link") {
      HabboWebTools.navigateToURL(this._linkUrl, "_empty");
      return;
    }
    super.dialogEventProc(windowEvent, windowModel);
  }
  set linkTitle(linkTitle) {
    this._linkTitle = linkTitle;
    let childByTag = this._window?.findChildByTag("LINK");
    if (childByTag != null) {
      childByTag.caption = this._linkTitle;
    }
  }
  get linkTitle() {
    return this._linkTitle;
  }
  set linkUrl(linkUrl) {
    this._linkUrl = linkUrl;
  }
  get linkUrl() {
    return this._linkUrl;
  }
};
