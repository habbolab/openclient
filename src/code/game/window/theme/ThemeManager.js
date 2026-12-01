var borderStylePropertyKey = "illumina_border:border_style";
var illuminaLightBorderStyle = "illumina_light";
var illuminaDarkBorderStyle = "illumina_dark";
var borderStyleOptions = [illuminaLightBorderStyle, illuminaDarkBorderStyle];
var ThemeManager = class ThemeManager {
  constructor(e) {
    this._skinContainer = e;
    let t = new PropertyMap();
    t.addBoolean(PropertyKeys.ALWAYS_SHOW_SELECTION, false);
    t.addEnumeration(PropertyKeys.ANTIALIAS_TYPE, ___i.ADVANCED, [___i.NORMAL, ___i.ADVANCED]);
    t.addBoolean(PropertyKeys.ALLOW_SHIFT_SCROLL_HORIZONTAL, false);
    t.addString(PropertyKeys.ASSET_URI, null);
    t.addBoolean(PropertyKeys.AUTO_ARRANGE_ITEMS, true);
    t.addEnumeration(PropertyKeys.AUTO_SIZE, TextFieldAutoSize.NONE, [
      TextFieldAutoSize.NONE,
      TextFieldAutoSize.LEFT,
      TextFieldAutoSize.CENTER,
      TextFieldAutoSize.RIGHT,
    ]);
    t.addString(PropertyKeys.BITMAP_ASSET_NAME, null);
    t.addEnumeration(PropertyKeys.BITMAP_FILL_MODE, "stretch", ["stretch", "tile", "center", "cover", "contain"]);
    t.addBoolean(PropertyKeys.BORDER, false);
    t.addHex(PropertyKeys.BORDER_COLOR, 0);
    t.addBoolean(PropertyKeys.CONDENSE_WHITE, false);
    t.addBoolean(PropertyKeys.CONTAINER_RESIZE_TO_COLUMNS, false);
    t.addEnumeration(PropertyKeys.DIRECTION, "down", ["up", "down", "left", "right"]);
    t.addBoolean(PropertyKeys.DISPLAY_AS_PASSWORD, false);
    t.addBoolean(PropertyKeys.DISPLAY_RAW, false);
    t.addBoolean(PropertyKeys.EDITABLE, true);
    t.addHex(PropertyKeys.ETCHING_COLOR, 0);
    t.addBoolean(PropertyKeys.FIT_SIZE_TO_CONTENTS, false);
    t.addBoolean(PropertyKeys.FLIP_X, false);
    t.addBoolean(PropertyKeys.FLIP_Y, false);
    t.addBoolean(PropertyKeys.FOCUS_CAPTURER, false);
    t.addHex(PropertyKeys.GRADIENT_COLOR1, 4294967295);
    t.addHex(PropertyKeys.GRADIENT_COLOR2, 4278190080);
    t.addEnumeration(PropertyKeys.GRADIENT_MODE, "linear", ["linear", "radial"]);
    t.addBoolean(PropertyKeys.GREYSCALE, false);
    t.addEnumeration(PropertyKeys.GRID_FIT_TYPE, GridFitType.PIXEL, [
      GridFitType.PIXEL,
      GridFitType.NONE,
      GridFitType.SUBPIXEL,
    ]);
    t.addBoolean(PropertyKeys.HANDLE_BITMAP_DISPOSING, true);
    t.addString(PropertyKeys.HELP_PAGE, "");
    t.addEnumeration(PropertyKeys.HTML_LINK_TARGET, LinkTarget.DEFAULT, [
      LinkTarget.DEFAULT,
      LinkTarget.BLANK,
      LinkTarget.PARENT,
      LinkTarget.SELF,
      LinkTarget.TOP,
      LinkTarget.INTERNAL,
    ]);
    t.addInt(PropertyKeys.ITEM_SPACING, 0);
    t.addInt(PropertyKeys.MARGIN_LEFT, 0);
    t.addInt(PropertyKeys.MARGIN_TOP, 0);
    t.addInt(PropertyKeys.MARGIN_RIGHT, 0);
    t.addInt(PropertyKeys.MARGIN_BOTTOM, 0);
    t.addInt(PropertyKeys.MAX_CHARS, 0);
    t.addInt(PropertyKeys.MAX_LINES, 0);
    t.addArray(PropertyKeys.MENU_ITEM_ARRAY, []);
    t.addBoolean(PropertyKeys.MOUSE_WHEEL_ENABLED, true);
    t.addBoolean(PropertyKeys.MULTILINE, false);
    t.addEnumeration(
      PropertyKeys.PIVOT_POINT,
      PivotPoint.PIVOT_NAMES[PivotPoint.TOP_LEFT],
      PropertyKeys.PIVOT_POINT_RANGE,
    );
    t.addInt(PropertyKeys.POINTER_OFFSET, 0);
    t.addNumber(PropertyKeys.RADIUS, 0);
    t.addBoolean(PropertyKeys.RESIZE_ON_ITEM_UPDATE, false);
    t.addBoolean(PropertyKeys.INVERSE_RESIZE_ON_ITEM_UPDATE, false);
    t.addString(PropertyKeys.RESTRICT, null);
    t.addBoolean(PropertyKeys.SCALE_TO_FIT_ITEMS, false);
    t.addString(PropertyKeys.SCROLLABLE, "");
    t.addBoolean(PropertyKeys.SELECTABLE, true);
    t.addEnumeration(PropertyKeys.SHAPE, "rectangle", ["rectangle", "round_rectangle", "ellipse", "rhombus"]);
    t.addString(PropertyKeys.SIDES, "all");
    t.addHex(PropertyKeys.STROKE_COLOR, 4278190080);
    t.addNumber(PropertyKeys.STROKE_HSV_SHADE, 0);
    t.addNumber(PropertyKeys.STROKE_THICKNESS, 0);
    t.addBoolean(PropertyKeys.STRETCHED_X, true);
    t.addBoolean(PropertyKeys.STRETCHED_Y, true);
    t.addHex(PropertyKeys.TEXT_COLOR, 0);
    t.addEnumeration(PropertyKeys.TEXT_STYLE, TextStyleManager.REGULAR, TextStyleManager.getStyleNameArrayRef());
    t.addBoolean(PropertyKeys.TINT, false);
    t.addString(PropertyKeys.TOOL_TIP_CAPTION, "");
    t.addUint(PropertyKeys.TOOL_TIP_DELAY, 500);
    t.addBoolean(PropertyKeys.TOOL_TIP_IS_DYNAMIC, false);
    t.addBoolean(PropertyKeys.INTERACTIVE_CURSOR_DISABLED, false);
    t.addBoolean(PropertyKeys.VERTICAL, false);
    t.addEnumeration(PropertyKeys.WIDGET_TYPE, "", []);
    t.addBoolean(PropertyKeys.WORD_WRAP, false);
    t.addNumber(PropertyKeys.ZOOM_X, 1);
    t.addNumber(PropertyKeys.ZOOM_Y, 1);
    t.addBoolean(PropertyKeys.OPEN_UPWARD, false);
    t.addBoolean(PropertyKeys.KEEP_OPEN_ON_DEACTIVATE, false);
    t.addInt(PropertyKeys.PADDING_HORIZONTAL, 6);
    t.addInt(PropertyKeys.PADDING_VERTICAL, 6);
    t.addString(PropertyKeys.OVERFLOW_REPLACE, "");
    t.addBoolean(PropertyKeys.WRAP_X, false);
    t.addBoolean(PropertyKeys.WRAP_Y, false);
    t.addNumber(PropertyKeys.ROTATION, 0);
    t.addEnumeration(borderStylePropertyKey, illuminaLightBorderStyle, borderStyleOptions);
    this._themes.set(Theme.NONE, new Theme(Theme.NONE, false, 0, Number.MAX_SAFE_INTEGER, t));
    let r = 0;
    for (; this._skinContainer.skinRendererExists(WindowType.WINDOW_TYPE_ICON, r);) r++;
    this._themes.set(Theme.ICON, new Theme(Theme.ICON, false, 0, r, t));
    let a = 0;
    for (
      ;
      this._skinContainer.skinRendererExists(WindowType.WINDOW_TYPE_BORDER, a) &&
      a < ThemeManager.LEGACY_BORDER_STYLE_LIMIT;
    )
      a++;
    this._themes.set(Theme.LEGACY_BORDER, new Theme(Theme.LEGACY_BORDER, false, 0, a, t));
    this._themes.set(Theme.VOLTER, new Theme(Theme.VOLTER, true, 0, 3, t.clone()));
    let s = t.clone();
    s.addEnumeration(PropertyKeys.ANTIALIAS_TYPE, ___i.ADVANCED, [___i.NORMAL, ___i.ADVANCED]);
    s.addEnumeration(PropertyKeys.TEXT_STYLE, "u_regular", TextStyleManager.getStyleNameArrayRef());
    this._themes.set(Theme.UBUNTU, new Theme(Theme.UBUNTU, true, 3, 5, s));
    this._themes.set(Theme.MISC, new Theme(Theme.MISC, true, 1e4, 8, s.clone()));
    s = t.clone();
    s.addEnumeration(PropertyKeys.ANTIALIAS_TYPE, ___i.ADVANCED, [___i.NORMAL, ___i.ADVANCED]);
    t.addHex(PropertyKeys.ETCHING_COLOR, 3003121663);
    s.addEnumeration(PropertyKeys.TEXT_STYLE, "il_regular", TextStyleManager.getStyleNameArrayRef());
    this._themes.set(Theme.ILLUMINA_LIGHT, new Theme(Theme.ILLUMINA_LIGHT, true, 100, 100, s));
    s = s.clone();
    t.addEnumeration(borderStylePropertyKey, illuminaDarkBorderStyle, borderStyleOptions);
    this._themes.set(Theme.ILLUMINA_DARK, new Theme(Theme.ILLUMINA_DARK, true, 200, 100, s));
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
  getStyle(e, t, r) {
    if (e === Theme.NONE) return Number.parseInt(r, 10);
    let a = this._themes.get(e);
    if (a == null) return 0;
    for (let s = 0; s < a.styleCount; s++) {
      let o = a.baseStyle + s;
      if (r === this._skinContainer.getIntentByTypeAndStyle(t, o)) return o;
    }
    return a.baseStyle;
  }
  getThemeAndIntent(e, t) {
    let r = this._skinContainer.getIntentByTypeAndStyle(e, t);
    if (e === WindowType.WINDOW_TYPE_ICON) return { theme: Theme.ICON, intent: r };
    if (e === WindowType.WINDOW_TYPE_BORDER && t < ThemeManager.LEGACY_BORDER_STYLE_LIMIT)
      return { theme: Theme.LEGACY_BORDER, intent: r };
    for (let a of this._themes.values()) if (a.isReal && a.coversStyle(t)) return { theme: a.name, intent: r };
    return { theme: Theme.NONE, intent: r };
  }
  getIntents(e, t, r) {
    let a = [];
    if (t !== Theme.NONE) {
      let s = this._themes.get(t);
      if (s != null)
        for (let o = 0; o < s.styleCount; o++) {
          let d = this._skinContainer.getIntentByTypeAndStyle(e, s.baseStyle + o);
          if (d != null) {
            a.push(d);
          }
        }
    }
    if (a.length === 0) {
      a.push(String(r));
    }
    return a;
  }
  getPropertyDefaults(e) {
    for (let t of this._themes.values()) if (t.isReal && t.coversStyle(e)) return t.propertyDefaults;
    return new PropertyMap();
  }
  getThemes() {
    return [...ThemeManager.THEMES];
  }
};
