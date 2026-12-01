var OpenExternalLink = class {
  constructor(e, t) {
    this._url = t;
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
