var HTMLTextController = class HTMLTextController extends TextFieldController {
  static {
    __name(this, "HTMLTextController");
  }
  static HTML_STYLESHEET_KEY = "html_stylesheet";
  static _defaultLinkTarget = PropertyKeys.HTML_LINK_TARGET_VALUE;
  _linkTarget = PropertyKeys.HTML_LINK_TARGET_VALUE;
  _htmlStyleSheetString = null;
  _styleSheet = null;
  _linkClickListener = __name((e) => {
    this.immediateClickHandler(e);
  }, "_linkClickListener");
  _fieldScrollListener = __name(() => {
    this.refreshTextImage();
  }, "_fieldScrollListener");
  static set defaultLinkTarget(e) {
    HTMLTextController._defaultLinkTarget = e;
  }
  static get defaultLinkTarget() {
    return HTMLTextController._defaultLinkTarget;
  }
  set linkTarget(e) {
    if (PropertyKeys.HTML_LINK_TARGET_RANGE.indexOf(e) > -1) {
      this._linkTarget = e;
    }
  }
  get linkTarget() {
    return this._linkTarget === LinkTarget.DEFAULT ? HTMLTextController.defaultLinkTarget : this._linkTarget;
  }
  get htmlStyleSheetString() {
    return this._htmlStyleSheetString;
  }
  set htmlStyleSheetString(e) {
    HTMLTextController.setHtmlStyleSheetString(this, e);
  }
  constructWindow(e, r, t, i, s, o, d, c, f = null, l = null, b = 0, _ = "") {
    super.constructWindow(e, r, t, i, s, o, d, c, f, l, b, _);
    this.immediateClickMode = true;
    this._field.addEventListener(FlashEvent.SCROLL, this._fieldScrollListener);
    if ("allowedImageHosts" in this._field) {
      this._field.allowedImageHosts = [
        "images.habbo.com",
        "www.habbo.com",
        "www.habbo.com.br",
        "www.habbo.fi",
        "www.habbo.fr",
        "www.habbo.de",
        "www.habbo.nl",
        "www.habbo.es",
        "www.habbo.it",
        "www.habbo.com.tr",
        "sandbox.habbo.com",
        "duke.varoke.net",
        "s1.varoke.net",
        "d63.varoke.net",
        "dev.varoke.net",
      ];
    }
    this._field.type = TextFieldType.DYNAMIC;
    this._field.mouseEnabled = true;
    this._field.selectable = false;
    this._field.mouseWheelEnabled = true;
  }
  set immediateClickMode(e) {
    if (!(e === this._immediateClickMode || this._field == null)) {
      this._immediateClickMode = e;
      if (this._immediateClickMode) {
        this._field.addEventListener(FlashTextEvent.LINK, this._linkClickListener);
      } else {
        this._field.removeEventListener(FlashTextEvent.LINK, this._linkClickListener);
      }
    }
  }
  get immediateClickMode() {
    return super.immediateClickMode;
  }
  get text() {
    return this._field.htmlText;
  }
  get htmlText() {
    return this._field.htmlText;
  }
  refreshTextImage(e = false) {
    if (e && this.wordWrap) {
      this._field.width = this.width;
    }
    super.refreshTextImage(e);
  }
  set text(e) {
    if (e != null) {
      if (this._localized) {
        this.context?.removeLocalizationListener(this._caption.slice(2, this._caption.indexOf("}")), this);
        this._localized = false;
      }
      this._caption = e;
      if (this._caption.charAt(0) === "$" && this._caption.charAt(1) === "{") {
        this.context?.registerLocalizationListener(this._caption.slice(2, this._caption.indexOf("}")), this);
        this._localized = true;
      } else {
        if (this._field != null) {
          this._field.htmlText = HTMLTextController.convertLinksToEvents(this._caption);
          this.refreshTextImage();
        }
      }
    }
  }
  set localization(e) {
    if (e != null && this._field != null) {
      this._field.htmlText = this.limitStringLength(HTMLTextController.convertLinksToEvents(e));
      this.refreshTextImage();
    }
  }
  set htmlText(e) {
    if (e != null) {
      if (this._localized) {
        this.context?.removeLocalizationListener(this._caption.slice(2, this._caption.indexOf("}")), this);
        this._localized = false;
      }
      this._caption = e;
      if (this._caption.charAt(0) === "$" && this._caption.charAt(1) === "{") {
        this.context?.registerLocalizationListener(this._caption.slice(2, this._caption.indexOf("}")), this);
        this._localized = true;
      } else {
        if (this._field != null) {
          this._field.htmlText = HTMLTextController.convertLinksToEvents(this._caption);
          this._field.styleSheet = this._styleSheet;
          this.refreshTextImage();
        }
      }
    }
  }
  get properties() {
    let e = InteractiveController.writeInteractiveWindowProperties(this, super.properties);
    e.push(this.createProperty(PropertyKeys.EDITABLE, this._field.type === TextFieldType.INPUT));
    e.push(this.createProperty(PropertyKeys.FOCUS_CAPTURER, this._focusCapturer));
    e.push(this.createProperty(PropertyKeys.SELECTABLE, this._field.selectable));
    e.push(this.createProperty(PropertyKeys.DISPLAY_AS_PASSWORD, this._field.displayAsPassword));
    e.push(this.createProperty(PropertyKeys.DISPLAY_RAW, this._displayRaw));
    e.push(this.createProperty(PropertyKeys.HTML_LINK_TARGET, this._linkTarget));
    return e;
  }
  set properties(e) {
    for (let r of e)
      switch (r.key) {
        case PropertyKeys.HTML_LINK_TARGET:
          this._linkTarget = String(r.value);
          break;
        case HTMLTextController.HTML_STYLESHEET_KEY:
          this.htmlStyleSheetString = r.value == null ? null : String(r.value);
          break;
      }
    super.properties = e;
  }
  initializeLinkStyle() {
    let e = new FlashStyleSheet();
    let r = {};
    r.color = "#0051a4";
    let t = {};
    t.textDecoration = "underline";
    t.color = "#006de0";
    let i = {};
    i.color = "#0053ad";
    let s = {};
    s.textDecoration = "underline";
    e.setStyle("a:link", t);
    e.setStyle("a:hover", r);
    e.setStyle("a:active", i);
    e.setStyle(".visited", s);
    this.styleSheet = e;
  }
  dispose() {
    this._field.clearInlineImages();
    this._field.removeEventListener(FlashEvent.SCROLL, this._fieldScrollListener);
  }
  allowsAutoSizeRefresh() {
    return false;
  }
  immediateClickHandler(e) {
    if (e instanceof FlashTextEvent) {
      let r = WindowLinkEvent.allocate(e.text, this, null);
      if (this._events) {
        this._events.dispatchEvent(r);
      }
      let t = false;
      for (let i of this._context?.linkEventTrackers ?? [])
        if (i.linkPattern.length > 0) {
          if (r.link.substring(0, i.linkPattern.length) === i.linkPattern) {
            i.linkReceived(r.link);
            t = true;
          }
        } else {
          i.linkReceived(r.link);
        }
      if (!r.isWindowOperationPrevented()) {
        let i = this.procedure;
        i?.(r, this);
      }
      if (!t && !r.isWindowOperationPrevented() && this.linkTarget !== LinkTarget.INTERNAL) {
        HTMLTextController.openWebPage(e.text, this.linkTarget);
      }
      e.stopImmediatePropagation();
      r.recycle();
    } else super.immediateClickHandler(e);
  }
  static setHtmlStyleSheetString(e, r) {
    if (
      !(e == null || e._htmlStyleSheetString === r) &&
      ((e._htmlStyleSheetString = r), (e._styleSheet = null), e._htmlStyleSheetString != null)
    ) {
      let t = new FlashStyleSheet();
      t.parseCSS(e._htmlStyleSheetString);
      e._styleSheet = t;
    }
  }
  static convertLinksToEvents(e) {
    let r = e.replace(/<a[^>]+(http:\/\/[^"']+)['"][^>]*>(.*)<\/a>/gi, "<a href='event:$1'>$2</a>");
    r = r.replace(/<a[^>]+(https:\/\/[^"']+)['"][^>]*>(.*)<\/a>/gi, "<a href='event:$1'>$2</a>");
    return r;
  }
  static openWebPage(e, r) {
    navigateToURL(new URLRequest(e), r ?? HTMLTextController._defaultLinkTarget, true);
  }
};
