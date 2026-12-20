var OpenExternalLink = class {
  constructor(button, url) {
    this._url = url;
    button.procedure = this.onClick;
  }
  static {
    __name(this, "OpenExternalLink");
  }
  onClick = __name((event) => {
    if (event.type === WindowMouseEvent.CLICK) {
      window.open(this._url, "_blank");
    }
  }, "onClick");
};
