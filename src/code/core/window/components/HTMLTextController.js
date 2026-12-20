var HTMLTextController = class HTMLTextController extends TextFieldController {
  static {
    __name(this, "HTMLTextController");
  }
  static HTML_STYLESHEET_KEY = "html_stylesheet";
  static _defaultLinkTarget = PropertyKeys.HTML_LINK_TARGET_VALUE;
  _linkTarget = PropertyKeys.HTML_LINK_TARGET_VALUE;
  _htmlStyleSheetString = null;
  _styleSheet = null;
  _linkClickListener = __name((event) => {
    this.immediateClickHandler(event);
  }, "_linkClickListener");
  _fieldScrollListener = __name(() => {
    this.refreshTextImage();
  }, "_fieldScrollListener");
  static set defaultLinkTarget(defaultLinkTarget) {
    HTMLTextController._defaultLinkTarget = defaultLinkTarget;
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
  set htmlStyleSheetString(htmlStyleSheetString) {
    HTMLTextController.setHtmlStyleSheetString(this, htmlStyleSheetString);
  }
  constructWindow(
    name,
    type,
    style,
    param,
    context,
    rectangle,
    parent,
    procedure,
    properties = null,
    tags = null,
    id = 0,
    dynamicStyle = "",
  ) {
    super.constructWindow(
      name,
      type,
      style,
      param,
      context,
      rectangle,
      parent,
      procedure,
      properties,
      tags,
      id,
      dynamicStyle,
    );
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
  refreshTextImage(suppressResizeEvent = false) {
    if (suppressResizeEvent && this.wordWrap) {
      this._field.width = this.width;
    }
    super.refreshTextImage(suppressResizeEvent);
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
  set localization(localization) {
    if (localization != null && this._field != null) {
      this._field.htmlText = this.limitStringLength(HTMLTextController.convertLinksToEvents(localization));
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
    let properties = InteractiveController.writeInteractiveWindowProperties(this, super.properties);
    properties.push(this.createProperty(PropertyKeys.EDITABLE, this._field.type === TextFieldType.INPUT));
    properties.push(this.createProperty(PropertyKeys.FOCUS_CAPTURER, this._focusCapturer));
    properties.push(this.createProperty(PropertyKeys.SELECTABLE, this._field.selectable));
    properties.push(this.createProperty(PropertyKeys.DISPLAY_AS_PASSWORD, this._field.displayAsPassword));
    properties.push(this.createProperty(PropertyKeys.DISPLAY_RAW, this._displayRaw));
    properties.push(this.createProperty(PropertyKeys.HTML_LINK_TARGET, this._linkTarget));
    return properties;
  }
  set properties(properties) {
    for (let property of properties)
      switch (property.key) {
        case PropertyKeys.HTML_LINK_TARGET:
          this._linkTarget = String(property.value);
          break;
        case HTMLTextController.HTML_STYLESHEET_KEY:
          this.htmlStyleSheetString = property.value == null ? null : String(property.value);
          break;
      }
    super.properties = properties;
  }
  initializeLinkStyle() {
    let flashStyleSheet = new FlashStyleSheet();
    let hoverStyle = {};
    hoverStyle.color = "#0051a4";
    let linkStyle = {};
    linkStyle.textDecoration = "underline";
    linkStyle.color = "#006de0";
    let activeStyle = {};
    activeStyle.color = "#0053ad";
    let visitedStyle = {};
    visitedStyle.textDecoration = "underline";
    flashStyleSheet.setStyle("a:link", linkStyle);
    flashStyleSheet.setStyle("a:hover", hoverStyle);
    flashStyleSheet.setStyle("a:active", activeStyle);
    flashStyleSheet.setStyle(".visited", visitedStyle);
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
      let linkEvent = WindowLinkEvent.allocate(event.text, this, null);
      if (this._events) {
        this._events.dispatchEvent(linkEvent);
      }
      let handled = false;
      for (let tracker of this._context?.linkEventTrackers ?? [])
        if (tracker.linkPattern.length > 0) {
          if (linkEvent.link.substring(0, tracker.linkPattern.length) === tracker.linkPattern) {
            tracker.linkReceived(linkEvent.link);
            handled = true;
          }
        } else {
          tracker.linkReceived(linkEvent.link);
        }
      if (!linkEvent.isWindowOperationPrevented()) {
        let procedure = this.procedure;
        procedure?.(linkEvent, this);
      }
      if (!handled && !linkEvent.isWindowOperationPrevented() && this.linkTarget !== LinkTarget.INTERNAL) {
        HTMLTextController.openWebPage(event.text, this.linkTarget);
      }
      event.stopImmediatePropagation();
      linkEvent.recycle();
    } else super.immediateClickHandler(event);
  }
  static setHtmlStyleSheetString(htmlTextController, styleSheetString) {
    if (
      !(htmlTextController == null || htmlTextController._htmlStyleSheetString === styleSheetString) &&
      ((htmlTextController._htmlStyleSheetString = styleSheetString),
      (htmlTextController._styleSheet = null),
      htmlTextController._htmlStyleSheetString != null)
    ) {
      let flashStyleSheet = new FlashStyleSheet();
      flashStyleSheet.parseCSS(htmlTextController._htmlStyleSheetString);
      htmlTextController._styleSheet = flashStyleSheet;
    }
  }
  static convertLinksToEvents(html) {
    let converted = html.replace(/<a[^>]+(http:\/\/[^"']+)['"][^>]*>(.*)<\/a>/gi, "<a href='event:$1'>$2</a>");
    converted = converted.replace(/<a[^>]+(https:\/\/[^"']+)['"][^>]*>(.*)<\/a>/gi, "<a href='event:$1'>$2</a>");
    return converted;
  }
  static openWebPage(url, target) {
    navigateToURL(new URLRequest(url), target ?? HTMLTextController._defaultLinkTarget, true);
  }
};
