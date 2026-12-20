var TextLabelController = class TextLabelController extends WindowController {
  static {
    __name(this, "TextLabelController");
  }
  static MARGINS_KEY = "margins";
  _textColor = null;
  _textStyleName = "";
  _text = "";
  _localized = false;
  _margins = null;
  _textHeight = 0;
  _textWidth = 0;
  _refreshing = false;
  _vertical = false;
  _pendingProperties = null;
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
    this._textStyleName = String(
      context.getWindowFactory().getThemeManager().getPropertyDefaults(style).get(PropertyKeys.TEXT_STYLE),
    );
    TextStyleManager.events?.addEventListener?.(FlashEvent.CHANGE, this.onTextStyleChanged);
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
  }
  get antiAliasType() {
    return this.textField.antiAliasType;
  }
  get autoSize() {
    return this.textField.autoSize;
  }
  get bold() {
    return this.textField.defaultTextFormat.bold === true;
  }
  get border() {
    return this.textField.border;
  }
  get borderColor() {
    return this.textField.borderColor;
  }
  get defaultTextFormat() {
    return this.textField.defaultTextFormat;
  }
  get embedFonts() {
    return this.textField.embedFonts;
  }
  get fontFace() {
    return this.textField.defaultTextFormat.font ?? "";
  }
  get fontSize() {
    return this.textField.defaultTextFormat.size == null ? 12 : Number(this.textField.defaultTextFormat.size);
  }
  get gridFitType() {
    return this.textField.gridFitType;
  }
  get italic() {
    return this.textField.defaultTextFormat.italic === true;
  }
  get kerning() {
    return this.textField.defaultTextFormat.kerning === true;
  }
  get length() {
    return this._text.length;
  }
  get margins() {
    if (this._margins == null) {
      this._margins = new TextMargins(0, 0, 0, 0, (textMargins) => this.setTextMargins(textMargins));
    }
    return this._margins;
  }
  get maxChars() {
    return this.textField.maxChars;
  }
  get sharpness() {
    return this.textField.sharpness;
  }
  get spacing() {
    return Number(this.textField.defaultTextFormat.letterSpacing ?? 0);
  }
  get text() {
    return this._text;
  }
  get textColor() {
    return Number(this._textColor ?? 0);
  }
  get textBackground() {
    return this.background;
  }
  get textBackgroundColor() {
    return this.color;
  }
  get textHeight() {
    return this._textHeight;
  }
  get textWidth() {
    return this._textWidth;
  }
  get textStyle() {
    return TextStyleManager.getStyle(this._textStyleName) ?? new TextStyle();
  }
  get thickness() {
    return this.textField.thickness;
  }
  get underline() {
    return this.textField.defaultTextFormat.underline === true;
  }
  get glyphOffsetX() {
    return this._margins?.left ?? 0;
  }
  get glyphOffsetY() {
    return this._margins?.top ?? 0;
  }
  get hasTextColor() {
    return this._textColor != null;
  }
  get vertical() {
    return this._vertical;
  }
  set vertical(vertical) {
    this._vertical = vertical;
    this.refresh();
  }
  get textField() {
    let textFieldByStyleName = TextFieldCache.getTextFieldByStyleName(this._textStyleName) ?? new TextField();
    textFieldByStyleName.text = this._text;
    if (this._textColor != null) {
      textFieldByStyleName.textColor = this._textColor;
    }
    return textFieldByStyleName;
  }
  set text(text) {
    if (text != null) {
      if (this._localized) {
        this.context?.removeLocalizationListener(this._caption.slice(2, this._caption.indexOf("}")), this);
        this._localized = false;
      }
      this._caption = text;
      if (this._caption.charAt(0) === "$" && this._caption.charAt(1) === "{") {
        this.context?.registerLocalizationListener(this._caption.slice(2, this._caption.indexOf("}")), this);
        this._localized = true;
      } else {
        this._text = text;
        this.refresh();
      }
    }
  }
  set caption(text) {
    this.text = text;
  }
  get caption() {
    return super.caption;
  }
  set localization(text) {
    if (text != null) {
      this._text = text;
      this.refresh();
    }
  }
  set textStyle(textStyle) {
    if (textStyle != null && this._textStyleName !== textStyle.name) {
      this._textStyleName = textStyle.name;
      this.refresh();
    }
  }
  set textColor(textColor) {
    if (textColor !== this._textColor) {
      this._textColor = textColor;
      this.refresh();
    }
  }
  dispose() {
    if (!this._disposed) {
      TextStyleManager.events?.removeEventListener?.(FlashEvent.CHANGE, this.onTextStyleChanged);
      if (this._localized) {
        this._localized = false;
        this.context?.removeLocalizationListener(this._caption.slice(2, this._caption.indexOf("}")), this);
      }
      this._margins?.dispose();
      this._margins = null;
      super.dispose();
    }
  }
  get properties() {
    let properties = super.properties;
    let style = TextStyleManager.getStyle(this._textStyleName) ?? new TextStyle();
    let defaultTextColor = Number(
      style.color != null ? style.color : this.getDefaultProperty(PropertyKeys.TEXT_COLOR).value,
    );
    properties.push(this.createProperty(PropertyKeys.TEXT_STYLE, this._textStyleName));
    properties.push(
      new PropertyStruct(
        PropertyKeys.TEXT_COLOR,
        this._textColor == null ? defaultTextColor : this._textColor,
        PropertyStruct.HEX,
        this._textColor != null && this._textColor !== defaultTextColor,
      ),
    );
    properties.push(this.createProperty(PropertyKeys.VERTICAL, this._vertical));
    if (this._margins != null) {
      properties.push(this.createProperty(PropertyKeys.MARGIN_LEFT, this._margins.left));
      properties.push(this.createProperty(PropertyKeys.MARGIN_TOP, this._margins.top));
      properties.push(this.createProperty(PropertyKeys.MARGIN_RIGHT, this._margins.right));
      properties.push(this.createProperty(PropertyKeys.MARGIN_BOTTOM, this._margins.bottom));
    } else {
      properties.push(this.getDefaultProperty(PropertyKeys.MARGIN_LEFT));
      properties.push(this.getDefaultProperty(PropertyKeys.MARGIN_TOP));
      properties.push(this.getDefaultProperty(PropertyKeys.MARGIN_RIGHT));
      properties.push(this.getDefaultProperty(PropertyKeys.MARGIN_BOTTOM));
    }
    return properties;
  }
  set properties(pendingProperties) {
    if (this._textStyleName.length === 0) {
      this._pendingProperties = pendingProperties;
      return;
    }
    this._pendingProperties = null;
    for (let property of pendingProperties)
      switch (property.key) {
        case PropertyKeys.TEXT_STYLE:
          this.textStyle = TextStyleManager.getStyle(String(property.value)) ?? new TextStyle();
          break;
        case PropertyKeys.TEXT_COLOR:
          this._textColor = property.value;
          break;
        case PropertyKeys.MARGIN_LEFT:
          if (this._margins != null || property.valid) {
            this.margins.left = property.value;
          }
          break;
        case PropertyKeys.MARGIN_TOP:
          if (this._margins != null || property.valid) {
            this.margins.top = property.value;
          }
          break;
        case PropertyKeys.MARGIN_RIGHT:
          if (this._margins != null || property.valid) {
            this.margins.right = property.value;
          }
          break;
        case PropertyKeys.MARGIN_BOTTOM:
          if (this._margins != null || property.valid) {
            this.margins.bottom = property.value;
          }
          break;
        case TextLabelController.MARGINS_KEY:
          this.setTextMarginMap(property.value);
          break;
        case PropertyKeys.VERTICAL:
          this.vertical = property.value;
          break;
      }
    super.properties = pendingProperties;
  }
  refresh(suppressResizeEvent = false) {
    if (this._refreshing) return;
    this._refreshing = true;
    let textField = this.textField;
    this._textWidth = textField.textWidth;
    this._textHeight = textField.textHeight;
    let borderSize = textField.border ? 1 : 0;
    let horizontalMargins = this._margins ? this._margins.left + this._margins.right : 0;
    let verticalMargins = this._margins ? this._margins.top + this._margins.bottom : 0;
    let availableWidth = this._modelWidth - horizontalMargins;
    let availableHeight = this._modelHeight - verticalMargins;
    let textFieldWidth = Math.floor(textField.width) + borderSize;
    let textFieldHeight = Math.floor(textField.height) + borderSize;
    let resized = false;
    if (this._vertical) {
      if (textFieldWidth !== availableHeight) {
        this.setRectangle(
          this._x,
          this._y,
          textFieldHeight + horizontalMargins,
          Math.floor(textField.width) + verticalMargins,
        );
        resized = true;
      }
      if (textFieldHeight < availableWidth) {
        textField.height = availableWidth - borderSize;
      } else {
        if (textFieldHeight > availableWidth) {
          this.setRectangle(
            this._x,
            this._y,
            textFieldHeight + horizontalMargins,
            Math.floor(textField.width) + verticalMargins,
          );
          resized = true;
        }
      }
    } else {
      if (textFieldWidth !== availableWidth) {
        this.setRectangle(
          this._x,
          this._y,
          textFieldWidth + horizontalMargins,
          Math.floor(textField.height) + verticalMargins,
        );
        resized = true;
      }
      if (textFieldHeight < availableHeight) {
        textField.height = availableHeight - borderSize;
      } else {
        if (textFieldHeight > availableHeight) {
          this.setRectangle(
            this._x,
            this._y,
            textFieldWidth + horizontalMargins,
            Math.floor(textField.height) + verticalMargins,
          );
          resized = true;
        }
      }
    }
    this._refreshing = false;
    this._context.invalidate(this, null, WindowRedrawFlag.REDRAW);
    if (!resized && !suppressResizeEvent && this._events) {
      let windowEvent = WindowEvent.allocate(WindowEvent.WINDOW_EVENT_RESIZED, this, null);
      this._events.dispatchEvent(windowEvent);
      windowEvent.recycle();
    }
  }
  setTextMargins(margins) {
    if (margins && margins !== this._margins) {
      if (this._margins) {
        this._margins.assign(margins.left, margins.top, margins.right, margins.bottom, (textMargins) =>
          this.setTextMargins(textMargins),
        );
      } else {
        this._margins = new TextMargins(margins.left, margins.top, margins.right, margins.bottom, (textMargins) =>
          this.setTextMargins(textMargins),
        );
      }
    }
    this.refresh();
  }
  onTextStyleChanged = __name((event) => {
    this.refresh();
  }, "onTextStyleChanged");
  setTextMarginMap(map) {
    if (this._margins) {
      this._margins.assign(Number(map.left), Number(map.top), Number(map.right), Number(map.bottom), (textMargins) =>
        this.setTextMargins(textMargins),
      );
    } else {
      this._margins = new TextMargins(
        Number(map.left),
        Number(map.top),
        Number(map.right),
        Number(map.bottom),
        (textMargins) => this.setTextMargins(textMargins),
      );
    }
    this.refresh();
  }
};
