var FormattedTextController = class extends TextController {
  static {
    __name(this, "FormattedTextController");
  }
  get text() {
    return this._field.htmlText;
  }
  set text(caption) {
    if (caption != null) {
      if (this._localized) {
        this.context?.removeLocalizationListener(this._caption.slice(2, this._caption.indexOf("}")), this);
        this._localized = false;
      }
      this._caption = caption;
      if (!this._displayRaw && this._caption.charAt(0) === "$" && this._caption.charAt(1) === "{") {
        this._localized = true;
        this.context?.registerLocalizationListener(this._caption.slice(2, this._caption.indexOf("}")), this);
      } else {
        if (this._field != null) {
          this._field.htmlText = this._caption;
          this.refreshTextImage();
        }
      }
    }
  }
  set localization(localization) {
    if (localization != null && this._field != null) {
      this._field.htmlText = this.limitStringLength(localization);
      this.refreshTextImage();
    }
  }
};
