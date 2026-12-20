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
  set linkTarget(linkTarget) {
    if (PropertyKeys.HTML_LINK_TARGET_RANGE.indexOf(linkTarget) > -1) {
      this._linkTarget = linkTarget;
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
  constructWindow(e, t, r, a, s, o, d, c, f = null, l = null, b = 0, _ = "") {
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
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
  set immediateClickMode(immediateClickMode) {
    if (!(immediateClickMode === this._immediateClickMode || this._field == null)) {
      this._immediateClickMode = immediateClickMode;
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
  set text(caption) {
    if (caption != null) {
      if (this._localized) {
        this.context?.removeLocalizationListener(this._caption.slice(2, this._caption.indexOf("}")), this);
        this._localized = false;
      }
      this._caption = caption;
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
  set htmlText(caption) {
    if (caption != null) {
      if (this._localized) {
        this.context?.removeLocalizationListener(this._caption.slice(2, this._caption.indexOf("}")), this);
        this._localized = false;
      }
      this._caption = caption;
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
    for (let t of e)
      switch (t.key) {
        case PropertyKeys.HTML_LINK_TARGET:
          this._linkTarget = String(t.value);
          break;
        case HTMLTextController.HTML_STYLESHEET_KEY:
          this.htmlStyleSheetString = t.value == null ? null : String(t.value);
          break;
      }
    super.properties = e;
  }
  initializeLinkStyle() {
    let flashStyleSheet = new FlashStyleSheet();
    let t = {};
    t.color = "#0051a4";
    let r = {};
    r.textDecoration = "underline";
    r.color = "#006de0";
    let a = {};
    a.color = "#0053ad";
    let s = {};
    s.textDecoration = "underline";
    flashStyleSheet.setStyle("a:link", r);
    flashStyleSheet.setStyle("a:hover", t);
    flashStyleSheet.setStyle("a:active", a);
    flashStyleSheet.setStyle(".visited", s);
    this.styleSheet = flashStyleSheet;
  }
  dispose() {
    this._field.clearInlineImages();
    this._field.removeEventListener(FlashEvent.SCROLL, this._fieldScrollListener);
  }
  allowsAutoSizeRefresh() {
    return false;
  }
  immediateClickHandler(event) {
    if (event instanceof FlashTextEvent) {
      let t = WindowLinkEvent.allocate(event.text, this, null);
      if (this._events) {
        this._events.dispatchEvent(t);
      }
      let r = false;
      for (let a of this._context?.linkEventTrackers ?? [])
        if (a.linkPattern.length > 0) {
          if (t.link.substring(0, a.linkPattern.length) === a.linkPattern) {
            a.linkReceived(t.link);
            r = true;
          }
        } else {
          a.linkReceived(t.link);
        }
      if (!t.isWindowOperationPrevented()) {
        let procedure = this.procedure;
        procedure?.(t, this);
      }
      if (!r && !t.isWindowOperationPrevented() && this.linkTarget !== LinkTarget.INTERNAL) {
        HTMLTextController.openWebPage(event.text, this.linkTarget);
      }
      event.stopImmediatePropagation();
      t.recycle();
    } else super.immediateClickHandler(event);
  }
  static setHtmlStyleSheetString(htmlTextController, t) {
    if (
      !(htmlTextController == null || htmlTextController._htmlStyleSheetString === t) &&
      ((htmlTextController._htmlStyleSheetString = t),
      (htmlTextController._styleSheet = null),
      htmlTextController._htmlStyleSheetString != null)
    ) {
      let flashStyleSheet = new FlashStyleSheet();
      flashStyleSheet.parseCSS(htmlTextController._htmlStyleSheetString);
      htmlTextController._styleSheet = flashStyleSheet;
    }
  }
  static convertLinksToEvents(e) {
    let t = e.replace(/<a[^>]+(http:\/\/[^"']+)['"][^>]*>(.*)<\/a>/gi, "<a href='event:$1'>$2</a>");
    t = t.replace(/<a[^>]+(https:\/\/[^"']+)['"][^>]*>(.*)<\/a>/gi, "<a href='event:$1'>$2</a>");
    return t;
  }
  static openWebPage(e, t) {
    navigateToURL(new URLRequest(e), t ?? HTMLTextController._defaultLinkTarget, true);
  }
};
