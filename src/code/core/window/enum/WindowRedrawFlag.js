var WindowRedrawFlag = class {
  static {
    __name(this, "WindowRedrawFlag");
  }
  static UNKNOWN = 0;
  static REDRAW = 1;
  static RESIZE = 2;
  static RELOCATE = 4;
  static STATE = 8;
  static BLEND = 16;
  static CASCADE = 32;
};
