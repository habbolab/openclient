var borderStylePropertyKey = "illumina_border:border_style";
var illuminaLightBorderStyle = "illumina_light";
var illuminaDarkBorderStyle = "illumina_dark";
var borderStyleOptions = [illuminaLightBorderStyle, illuminaDarkBorderStyle];
var ThemeManager = class ThemeManager {
  constructor(skinContainer) {
    this._skinContainer = skinContainer;
    let propertyMap = new PropertyMap();
    propertyMap.addBoolean(PropertyKeys.ALWAYS_SHOW_SELECTION, false);
    propertyMap.addEnumeration(PropertyKeys.ANTIALIAS_TYPE, AntiAliasType.ADVANCED, [
      AntiAliasType.NORMAL,
      AntiAliasType.ADVANCED,
    ]);
    propertyMap.addBoolean(PropertyKeys.ALLOW_SHIFT_SCROLL_HORIZONTAL, false);
    propertyMap.addString(PropertyKeys.ASSET_URI, null);
    propertyMap.addBoolean(PropertyKeys.AUTO_ARRANGE_ITEMS, true);
    propertyMap.addEnumeration(PropertyKeys.AUTO_SIZE, TextFieldAutoSize.NONE, [
      TextFieldAutoSize.NONE,
      TextFieldAutoSize.LEFT,
      TextFieldAutoSize.CENTER,
      TextFieldAutoSize.RIGHT,
    ]);
    propertyMap.addString(PropertyKeys.BITMAP_ASSET_NAME, null);
    propertyMap.addEnumeration(PropertyKeys.BITMAP_FILL_MODE, "stretch", [
      "stretch",
      "tile",
      "center",
      "cover",
      "contain",
    ]);
    propertyMap.addBoolean(PropertyKeys.BORDER, false);
    propertyMap.addHex(PropertyKeys.BORDER_COLOR, 0);
    propertyMap.addBoolean(PropertyKeys.CONDENSE_WHITE, false);
    propertyMap.addBoolean(PropertyKeys.CONTAINER_RESIZE_TO_COLUMNS, false);
    propertyMap.addEnumeration(PropertyKeys.DIRECTION, "down", ["up", "down", "left", "right"]);
    propertyMap.addBoolean(PropertyKeys.DISPLAY_AS_PASSWORD, false);
    propertyMap.addBoolean(PropertyKeys.DISPLAY_RAW, false);
    propertyMap.addBoolean(PropertyKeys.EDITABLE, true);
    propertyMap.addHex(PropertyKeys.ETCHING_COLOR, 0);
    propertyMap.addBoolean(PropertyKeys.FIT_SIZE_TO_CONTENTS, false);
    propertyMap.addBoolean(PropertyKeys.FLIP_X, false);
    propertyMap.addBoolean(PropertyKeys.FLIP_Y, false);
    propertyMap.addBoolean(PropertyKeys.FOCUS_CAPTURER, false);
    propertyMap.addHex(PropertyKeys.GRADIENT_COLOR1, 4294967295);
    propertyMap.addHex(PropertyKeys.GRADIENT_COLOR2, 4278190080);
    propertyMap.addEnumeration(PropertyKeys.GRADIENT_MODE, "linear", ["linear", "radial"]);
    propertyMap.addBoolean(PropertyKeys.GREYSCALE, false);
    propertyMap.addEnumeration(PropertyKeys.GRID_FIT_TYPE, GridFitType.PIXEL, [
      GridFitType.PIXEL,
      GridFitType.NONE,
      GridFitType.SUBPIXEL,
    ]);
    propertyMap.addBoolean(PropertyKeys.HANDLE_BITMAP_DISPOSING, true);
    propertyMap.addString(PropertyKeys.HELP_PAGE, "");
    propertyMap.addEnumeration(PropertyKeys.HTML_LINK_TARGET, LinkTarget.DEFAULT, [
      LinkTarget.DEFAULT,
      LinkTarget.BLANK,
      LinkTarget.PARENT,
      LinkTarget.SELF,
      LinkTarget.TOP,
      LinkTarget.INTERNAL,
    ]);
    propertyMap.addInt(PropertyKeys.ITEM_SPACING, 0);
    propertyMap.addInt(PropertyKeys.MARGIN_LEFT, 0);
    propertyMap.addInt(PropertyKeys.MARGIN_TOP, 0);
    propertyMap.addInt(PropertyKeys.MARGIN_RIGHT, 0);
    propertyMap.addInt(PropertyKeys.MARGIN_BOTTOM, 0);
    propertyMap.addInt(PropertyKeys.MAX_CHARS, 0);
    propertyMap.addInt(PropertyKeys.MAX_LINES, 0);
    propertyMap.addArray(PropertyKeys.MENU_ITEM_ARRAY, []);
    propertyMap.addBoolean(PropertyKeys.MOUSE_WHEEL_ENABLED, true);
    propertyMap.addBoolean(PropertyKeys.MULTILINE, false);
    propertyMap.addEnumeration(
      PropertyKeys.PIVOT_POINT,
      PivotPoint.PIVOT_NAMES[PivotPoint.TOP_LEFT],
      PropertyKeys.PIVOT_POINT_RANGE,
    );
    propertyMap.addInt(PropertyKeys.POINTER_OFFSET, 0);
    propertyMap.addNumber(PropertyKeys.RADIUS, 0);
    propertyMap.addBoolean(PropertyKeys.RESIZE_ON_ITEM_UPDATE, false);
    propertyMap.addBoolean(PropertyKeys.INVERSE_RESIZE_ON_ITEM_UPDATE, false);
    propertyMap.addString(PropertyKeys.RESTRICT, null);
    propertyMap.addBoolean(PropertyKeys.SCALE_TO_FIT_ITEMS, false);
    propertyMap.addString(PropertyKeys.SCROLLABLE, "");
    propertyMap.addBoolean(PropertyKeys.SELECTABLE, true);
    propertyMap.addEnumeration(PropertyKeys.SHAPE, "rectangle", ["rectangle", "round_rectangle", "ellipse", "rhombus"]);
    propertyMap.addString(PropertyKeys.SIDES, "all");
    propertyMap.addHex(PropertyKeys.STROKE_COLOR, 4278190080);
    propertyMap.addNumber(PropertyKeys.STROKE_HSV_SHADE, 0);
    propertyMap.addNumber(PropertyKeys.STROKE_THICKNESS, 0);
    propertyMap.addBoolean(PropertyKeys.STRETCHED_X, true);
    propertyMap.addBoolean(PropertyKeys.STRETCHED_Y, true);
    propertyMap.addHex(PropertyKeys.TEXT_COLOR, 0);
    propertyMap.addEnumeration(
      PropertyKeys.TEXT_STYLE,
      TextStyleManager.REGULAR,
      TextStyleManager.getStyleNameArrayRef(),
    );
    propertyMap.addBoolean(PropertyKeys.TINT, false);
    propertyMap.addString(PropertyKeys.TOOL_TIP_CAPTION, "");
    propertyMap.addUint(PropertyKeys.TOOL_TIP_DELAY, 500);
    propertyMap.addBoolean(PropertyKeys.TOOL_TIP_IS_DYNAMIC, false);
    propertyMap.addBoolean(PropertyKeys.INTERACTIVE_CURSOR_DISABLED, false);
    propertyMap.addBoolean(PropertyKeys.VERTICAL, false);
    propertyMap.addEnumeration(PropertyKeys.WIDGET_TYPE, "", []);
    propertyMap.addBoolean(PropertyKeys.WORD_WRAP, false);
    propertyMap.addNumber(PropertyKeys.ZOOM_X, 1);
    propertyMap.addNumber(PropertyKeys.ZOOM_Y, 1);
    propertyMap.addBoolean(PropertyKeys.OPEN_UPWARD, false);
    propertyMap.addBoolean(PropertyKeys.KEEP_OPEN_ON_DEACTIVATE, false);
    propertyMap.addInt(PropertyKeys.PADDING_HORIZONTAL, 6);
    propertyMap.addInt(PropertyKeys.PADDING_VERTICAL, 6);
    propertyMap.addString(PropertyKeys.OVERFLOW_REPLACE, "");
    propertyMap.addBoolean(PropertyKeys.WRAP_X, false);
    propertyMap.addBoolean(PropertyKeys.WRAP_Y, false);
    propertyMap.addNumber(PropertyKeys.ROTATION, 0);
    propertyMap.addEnumeration(borderStylePropertyKey, illuminaLightBorderStyle, borderStyleOptions);
    this._themes.set(Theme.NONE, new Theme(Theme.NONE, false, 0, Number.MAX_SAFE_INTEGER, propertyMap));
    let iconStyleCount = 0;
    for (; this._skinContainer.skinRendererExists(WindowType.WINDOW_TYPE_ICON, iconStyleCount);) iconStyleCount++;
    this._themes.set(Theme.ICON, new Theme(Theme.ICON, false, 0, iconStyleCount, propertyMap));
    let borderStyleCount = 0;
    for (
      ;
      this._skinContainer.skinRendererExists(WindowType.WINDOW_TYPE_BORDER, borderStyleCount) &&
      borderStyleCount < ThemeManager.LEGACY_BORDER_STYLE_LIMIT;
    )
      borderStyleCount++;
    this._themes.set(Theme.LEGACY_BORDER, new Theme(Theme.LEGACY_BORDER, false, 0, borderStyleCount, propertyMap));
    this._themes.set(Theme.VOLTER, new Theme(Theme.VOLTER, true, 0, 3, propertyMap.clone()));
    let themePropertyMap = propertyMap.clone();
    themePropertyMap.addEnumeration(PropertyKeys.ANTIALIAS_TYPE, AntiAliasType.ADVANCED, [
      AntiAliasType.NORMAL,
      AntiAliasType.ADVANCED,
    ]);
    themePropertyMap.addEnumeration(PropertyKeys.TEXT_STYLE, "u_regular", TextStyleManager.getStyleNameArrayRef());
    this._themes.set(Theme.UBUNTU, new Theme(Theme.UBUNTU, true, 3, 8, themePropertyMap));
    this._themes.set(Theme.MISC, new Theme(Theme.MISC, true, 1e4, 8, themePropertyMap.clone()));
    themePropertyMap = propertyMap.clone();
    themePropertyMap.addEnumeration(PropertyKeys.ANTIALIAS_TYPE, AntiAliasType.ADVANCED, [
      AntiAliasType.NORMAL,
      AntiAliasType.ADVANCED,
    ]);
    propertyMap.addHex(PropertyKeys.ETCHING_COLOR, 3003121663);
    themePropertyMap.addEnumeration(PropertyKeys.TEXT_STYLE, "il_regular", TextStyleManager.getStyleNameArrayRef());
    this._themes.set(Theme.ILLUMINA_LIGHT, new Theme(Theme.ILLUMINA_LIGHT, true, 100, 100, themePropertyMap));
    themePropertyMap = themePropertyMap.clone();
    propertyMap.addEnumeration(borderStylePropertyKey, illuminaDarkBorderStyle, borderStyleOptions);
    this._themes.set(Theme.ILLUMINA_DARK, new Theme(Theme.ILLUMINA_DARK, true, 200, 100, themePropertyMap));
  }
  static {
    __name(this, "ThemeManager");
  }
  static THEMES = [
    Theme.NONE,
    Theme.VOLTER,
    Theme.UBUNTU,
    Theme.MISC,
    Theme.ILLUMINA_LIGHT,
    Theme.ILLUMINA_DARK,
    Theme.ICON,
    Theme.LEGACY_BORDER,
  ];
  static LEGACY_BORDER_STYLE_LIMIT = 100;
  _themes = new Map();
  getStyle(themeName, windowType, intent) {
    if (themeName === Theme.NONE) return Number.parseInt(intent, 10);
    let theme = this._themes.get(themeName);
    if (theme == null) return 0;
    for (let i = 0; i < theme.styleCount; i++) {
      let style = theme.baseStyle + i;
      if (intent === this._skinContainer.getIntentByTypeAndStyle(windowType, style)) return style;
    }
    return theme.baseStyle;
  }
  getThemeAndIntent(windowType, style) {
    let intentByTypeAndStyle = this._skinContainer.getIntentByTypeAndStyle(windowType, style);
    if (windowType === WindowType.WINDOW_TYPE_ICON) return { theme: Theme.ICON, intent: intentByTypeAndStyle };
    if (windowType === WindowType.WINDOW_TYPE_BORDER && style < ThemeManager.LEGACY_BORDER_STYLE_LIMIT)
      return { theme: Theme.LEGACY_BORDER, intent: intentByTypeAndStyle };
    for (let theme of this._themes.values())
      if (theme.isReal && theme.coversStyle(style)) return { theme: theme.name, intent: intentByTypeAndStyle };
    return { theme: Theme.NONE, intent: intentByTypeAndStyle };
  }
  getIntents(windowType, themeName, style) {
    let intents = [];
    if (themeName !== Theme.NONE) {
      let theme = this._themes.get(themeName);
      if (theme != null)
        for (let i = 0; i < theme.styleCount; i++) {
          let intentByTypeAndStyle = this._skinContainer.getIntentByTypeAndStyle(windowType, theme.baseStyle + i);
          if (intentByTypeAndStyle != null) {
            intents.push(intentByTypeAndStyle);
          }
        }
    }
    if (intents.length === 0) {
      intents.push(String(style));
    }
    return intents;
  }
  getPropertyDefaults(style) {
    for (let theme of this._themes.values())
      if (theme.isReal && theme.coversStyle(style)) return theme.propertyDefaults;
    return new PropertyMap();
  }
  getThemes() {
    return [...ThemeManager.THEMES];
  }
};
