var toolTipNullProcedure = __name((...i) => {}, "nullProcedure");
var ToolTipController = class extends ButtonController {
  static {
    __name(this, "ToolTipController");
  }
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    super.constructWindow(
      e,
      t,
      r,
      a | WindowParam.WINDOW_PARAM_EXPAND_TO_ACCOMMODATE_CHILDREN,
      s,
      o,
      d,
      c ?? toolTipNullProcedure,
      f ?? void 0,
      l ?? void 0,
      b,
      _,
    );
  }
};
