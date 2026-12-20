var OpenExternalLink = class {
  constructor(e, url) {
    this._url = url;
    e.procedure = this.onClick;
  }
  static {
    __name(this, "OpenExternalLink");
  }
  onClick = __name((e) => {
    if (e.type === WindowMouseEvent.CLICK) {
      window.open(this._url, "_blank");
    }
  }, "onClick");
};
