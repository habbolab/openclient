var PropertyKeys = class {
  static {
    __name(this, "PropertyKeys");
  }
  static ALWAYS_SHOW_SELECTION = "always_show_selection";
  static ANTIALIAS_TYPE = "antialias_type";
  static ALLOW_SHIFT_SCROLL_HORIZONTAL = "allow_shift_scroll_horizontal";
  static ASSET_URI = "asset_uri";
  static AUTO_ARRANGE_ITEMS = "auto_arrange_items";
  static AUTO_SIZE = "auto_size";
  static BITMAP_ASSET_NAME = "bitmap_asset_name";
  static BITMAP_FILL_MODE = "fill_mode";
  static BORDER = "border";
  static BORDER_COLOR = "border_color";
  static CONDENSE_WHITE = "condense_white";
  static CONTAINER_RESIZE_TO_COLUMNS = "container_resize_to_columns";
  static DIRECTION = "direction";
  static DISPLAY_AS_PASSWORD = "display_as_password";
  static DISPLAY_RAW = "display_raw";
  static EDITABLE = "editable";
  static FIT_SIZE_TO_CONTENTS = "fit_size_to_contents";
  static FLIP_X = "flip_x";
  static FLIP_Y = "flip_y";
  static FOCUS_CAPTURER = "focus_capturer";
  static GRADIENT_COLOR1 = "color1";
  static GRADIENT_COLOR2 = "color2";
  static GRADIENT_MODE = "mode";
  static GREYSCALE = "greyscale";
  static GRID_FIT_TYPE = "grid_fit_type";
  static HANDLE_BITMAP_DISPOSING = "handle_bitmap_disposing";
  static HELP_PAGE = "help_page";
  static HTML_LINK_TARGET = "link_target";
  static INVERSE_RESIZE_ON_ITEM_UPDATE = "inverse_resize_on_item_update";
  static ITEM_SPACING = "spacing";
  static KEEP_OPEN_ON_DEACTIVATE = "keep_open_on_deactivate";
  static MARGIN_LEFT = "margin_left";
  static MARGIN_TOP = "margin_top";
  static MARGIN_RIGHT = "margin_right";
  static MARGIN_BOTTOM = "margin_bottom";
  static MAX_CHARS = "max_chars";
  static MAX_LINES = "max_lines";
  static MENU_ITEM_ARRAY = "item_array";
  static MOUSE_WHEEL_ENABLED = "mouse_wheel_enabled";
  static MULTILINE = "multiline";
  static OPEN_UPWARD = "open_upward";
  static PADDING_HORIZONTAL = "padding_horizontal";
  static PADDING_VERTICAL = "padding_vertical";
  static PIVOT_POINT = "pivot_point";
  static POINTER_OFFSET = "pointer_offset";
  static RADIUS = "radius";
  static RESIZE_ON_ITEM_UPDATE = "resize_on_item_update";
  static RESTRICT = "restrict";
  static SCALE_TO_FIT_ITEMS = "scale_to_fit_items";
  static SCROLLABLE = "scrollable";
  static SCROLL_STEP_H = "scroll_step_h";
  static SCROLL_STEP_V = "scroll_step_v";
  static SELECTABLE = "selectable";
  static SHAPE = "shape";
  static SIDES = "sides";
  static STROKE_COLOR = "stroke_color";
  static STROKE_HSV_SHADE = "stroke_hsv_shade";
  static STROKE_THICKNESS = "stroke_thickness";
  static STRETCHED_X = "stretched_x";
  static STRETCHED_Y = "stretched_y";
  static TEXT_COLOR = "text_color";
  static TEXT_STYLE = "text_style";
  static TINT = "tint";
  static TOOL_TIP_CAPTION = "tool_tip_caption";
  static TOOL_TIP_DELAY = "tool_tip_delay";
  static TOOL_TIP_IS_DYNAMIC = "tool_tip_is_dynamic";
  static INTERACTIVE_CURSOR_DISABLED = "interactive_cursor_disabled";
  static VERTICAL = "vertical";
  static WIDGET_TYPE = "widget_type";
  static WORD_WRAP = "word_wrap";
  static WRAP_X = "wrap_x";
  static WRAP_Y = "wrap_y";
  static ROTATION = "rotation";
  static ZOOM_X = "zoom_x";
  static ZOOM_Y = "zoom_y";
  static OVERFLOW_REPLACE = "overflow_replace";
  static TEST_ID_KEY = "test_id_key";
  static BOLD = "bold";
  static ETCHING_COLOR = "etching_color";
  static ETCHING_POSITION = "etching_position";
  static FONT_FACE = "font_face";
  static FONT_SIZE = "font_size";
  static ITALIC = "italic";
  static KERNING = "kerning";
  static LEADING = "leading";
  static SHARPNESS = "sharpness";
  static SPACING = "spacing";
  static THICKNESS = "thickness";
  static UNDERLINE = "underline";
  static ANTIALIAS_TYPE_RANGE = [AntiAliasType.NORMAL, AntiAliasType.ADVANCED];
  static ETCHING_POSITION_RANGE = [
    TextStyle.TOP_LEFT,
    TextStyle.TOP,
    TextStyle.TOP_RIGHT,
    TextStyle.LEFT,
    TextStyle.RIGHT,
    TextStyle.BOTTOM_LEFT,
    TextStyle.BOTTOM,
    TextStyle.BOTTOM_RIGHT,
  ];
  static HTML_LINK_TARGET_VALUE = LinkTarget.DEFAULT;
  static HTML_LINK_TARGET_RANGE = [
    LinkTarget.DEFAULT,
    LinkTarget.BLANK,
    LinkTarget.PARENT,
    LinkTarget.SELF,
    LinkTarget.TOP,
    LinkTarget.INTERNAL,
  ];
  static PIVOT_POINT_RANGE = PivotPoint.PIVOT_NAMES;
};
