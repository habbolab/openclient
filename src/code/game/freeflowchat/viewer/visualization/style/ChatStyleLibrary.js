var ChatStyleLibrary = class ChatStyleLibrary {
  static {
    __name(this, "ChatStyleLibrary");
  }
  static DEFAULT_STYLE_ID = 0;
  _assets;
  _styles = new HabboMap();
  constructor(assets) {
    this._assets = assets;
    let xml = xmlFactory(String(this._assets.getAssetByName("chatstyles_xml")?.content ?? ""));
    for (let styleElement of xml.child("style").toDomElements()) {
      let styleId = Number(styleElement.getAttribute("id") ?? 0);
      let attribute = styleElement.getAttribute("assetId") ?? "";
      let isSystemStyle = styleElement.getAttribute("systemStyle") === "true";
      let purchasable = styleElement.getAttribute("purchasable") === "true";
      let isHcOnly = styleElement.getAttribute("hcOnly") === "true";
      let isStaffOverrideable = styleElement.getAttribute("staffOverrideable") === "true";
      let allowHTML = styleElement.getAttribute("allowHTML") === "true";
      let isAmbassadorOnly = styleElement.getAttribute("ambassadorOnly") === "true";
      let isNotification = styleElement.getAttribute("notification") === "true";
      try {
        let style = this.initializeStyleFromAssets(
          attribute,
          isSystemStyle,
          purchasable,
          isHcOnly,
          isStaffOverrideable,
          allowHTML,
          isAmbassadorOnly,
          isNotification,
        );
        this._styles.add(styleId, style);
      } catch (error) {
        let errorMessage = error instanceof Error ? error.message : String(error);
      }
    }
  }
  dispose() {
    this._styles.dispose();
    this._styles = null;
    this._assets = null;
  }
  get disposed() {
    return this._assets == null;
  }
  getStyleIds() {
    return this._styles.getKeys();
  }
  getStyle(styleId) {
    return this._styles.getValue(styleId) ?? this._styles.getValue(ChatStyleLibrary.DEFAULT_STYLE_ID) ?? null;
  }
  initializeStyleFromAssets(
    assetId,
    isSystemStyle,
    purchasable,
    isHcOnly,
    isStaffOverrideable,
    allowHTML,
    isAmbassadorOnly,
    isNotification,
  ) {
    let assets = this._assets;
    let regpoints = String(assets.getAssetByName(`style_${assetId}_regpoints`)?.content ?? "");
    let content = assets.getAssetByName(`style_${assetId}_chat_bubble_base`)?.content;
    let configPoint = this.getConfigPoint(regpoints, "9sliceXY");
    let sliceSizePoint = this.getConfigPoint(regpoints, "9sliceWH");
    let flashRectangle = new FlashRectangle(configPoint.x, configPoint.y, sliceSizePoint.x, sliceSizePoint.y);
    let faceOffset = this.hasConfig(regpoints, "faceXY") ? this.getConfigPoint(regpoints, "faceXY") : null;
    let pointer = null;
    let pointerY = 0;
    let pointerXMargins = null;
    let isAnonymous = this.hasConfig(regpoints, "anonymous") ? this.getConfigBoolean(regpoints, "anonymous") : false;
    if (!isAnonymous) {
      pointer = assets.getAssetByName(`style_${assetId}_chat_bubble_pointer`)?.content;
      pointerY = Number(this.getConfigCSV(regpoints, "pointerY")[0] ?? 0);
      pointerXMargins = this.hasConfig(regpoints, "pointerXMargins")
        ? this.getConfigIntArray(regpoints, "pointerXMargins")
        : null;
    }
    let emblem = null;
    let emblemOffset = null;
    if (this.hasConfig(regpoints, "emblemXY") && assets.hasAsset(`style_${assetId}_chat_bubble_emblem`)) {
      emblem = assets.getAssetByName(`style_${assetId}_chat_bubble_emblem`)?.content;
      emblemOffset = this.getConfigPoint(regpoints, "emblemXY");
    }
    let alternateEmblem = null;
    let alternateEmblemOffset = null;
    if (
      this.hasConfig(regpoints, "emblemMultilineXY") &&
      assets.hasAsset(`style_${assetId}_chat_bubble_emblem_multiline`)
    ) {
      alternateEmblem = assets.getAssetByName(`style_${assetId}_chat_bubble_emblem_multiline`)?.content;
      alternateEmblemOffset = this.getConfigPoint(regpoints, "emblemMultilineXY");
    }
    let iconImage = assets.hasAsset(`style_${assetId}_icon`)
      ? assets.getAssetByName(`style_${assetId}_icon`)?.content
      : null;
    let configRect = this.getConfigRect(regpoints, "textFieldMargins");
    let selectorPreview = assets.getAssetByName(`style_${assetId}_selector_preview`)?.content;
    let color = assets.hasAsset(`style_${assetId}_chat_bubble_color`)
      ? assets.getAssetByName(`style_${assetId}_chat_bubble_color`)?.content
      : null;
    let colorOffset = this.hasConfig(regpoints, "colorXY") ? this.getConfigPoint(regpoints, "colorXY") : null;
    let overlap = this.hasConfig(regpoints, "overlapRect") ? this.getConfigRect(regpoints, "overlapRect") : null;
    let textColor = this.hasConfig(regpoints, "textColorRGB")
      ? Number(this.getConfigCSV(regpoints, "textColorRGB")[0] ?? 0)
      : 0;
    let fontFace = this.hasConfig(regpoints, "fontFace")
      ? String(this.getConfigCSV(regpoints, "fontFace")[0] ?? "Volter")
      : "Volter";
    let fontSize = this.hasConfig(regpoints, "fontSize") ? Number(this.getConfigCSV(regpoints, "fontSize")[0] ?? 9) : 9;
    let flashTextFormat = new FlashTextFormat(fontFace, fontSize, textColor);
    let linkColor = this.hasConfig(regpoints, "linkColorRGB")
      ? Number(this.getConfigCSV(regpoints, "linkColorRGB")[0] ?? textColor)
      : textColor;
    let linkHoverColor = this.hasConfig(regpoints, "linkHoverColorRGB")
      ? Number(this.getConfigCSV(regpoints, "linkHoverColorRGB")[0] ?? textColor)
      : textColor;
    let linkActiveColor = this.hasConfig(regpoints, "linkActiveColorRGB")
      ? Number(this.getConfigCSV(regpoints, "linkActiveColorRGB")[0] ?? textColor)
      : textColor;
    let flashStyleSheet = new FlashStyleSheet();
    flashStyleSheet.setStyle("a:link", { textDecoration: "underline", color: this.toHexString(linkColor) });
    flashStyleSheet.setStyle("a:active", { color: this.toHexString(linkActiveColor) });
    flashStyleSheet.setStyle("a:hover", { color: this.toHexString(linkHoverColor) });
    let usePixelPerfectNineSlice = this.hasConfig(regpoints, "usePixelPerfectNineSlice")
      ? this.getConfigBoolean(regpoints, "usePixelPerfectNineSlice")
      : false;
    return new ChatStyle(
      content,
      flashRectangle,
      pointer,
      pointerY,
      pointerXMargins,
      configRect,
      flashTextFormat,
      isAnonymous,
      emblem,
      emblemOffset,
      alternateEmblem,
      alternateEmblemOffset,
      faceOffset,
      iconImage,
      selectorPreview,
      isSystemStyle,
      purchasable,
      isHcOnly,
      isStaffOverrideable,
      isAmbassadorOnly,
      isNotification,
      color,
      colorOffset,
      overlap,
      allowHTML,
      flashStyleSheet,
      usePixelPerfectNineSlice,
    );
  }
  toHexString(value) {
    let hex = value.toString(16);
    for (; hex.length < 6;) hex = `0${hex}`;
    return `#${hex}`;
  }
  hasConfig(config, key) {
    return config.indexOf(key) !== -1;
  }
  getConfigCSV(config, key) {
    let index = config.indexOf(key);
    if (index === -1) return [];
    let equalsIndex = config.indexOf("=", index);
    let lineEnd = config.indexOf(
      `\r
`,
      equalsIndex,
    );
    if (lineEnd === -1) {
      lineEnd = config.indexOf(
        `
`,
        equalsIndex,
      );
    }
    if (lineEnd === -1) {
      lineEnd = config.length;
    }
    let hasSpace = config.charAt(equalsIndex + 1) === " ";
    return config.substring(equalsIndex + (hasSpace ? 2 : 1), lineEnd).split(",");
  }
  getConfigPoint(config, key) {
    let configCSV = this.getConfigCSV(config, key);
    return new FlashPoint(Number(configCSV[0] ?? 0), Number(configCSV[1] ?? 0));
  }
  getConfigIntArray(config, key) {
    return this.getConfigCSV(config, key).map((value) => Number(value));
  }
  getConfigRect(config, key) {
    let configCSV = this.getConfigCSV(config, key);
    return new FlashRectangle(
      Number(configCSV[0] ?? 0),
      Number(configCSV[1] ?? 0),
      Number(configCSV[2] ?? 0),
      Number(configCSV[3] ?? 0),
    );
  }
  getConfigBoolean(config, key) {
    return this.getConfigCSV(config, key)[0] === "true";
  }
};
