var toolTipNullProcedure = __name((...args) => {}, "nullProcedure");
var ToolTipController = class extends ButtonController {
  static {
    __name(this, "ToolTipController");
  }
  constructWindow(
    name,
    type,
    style,
    param,
    context,
    rectangle,
    parent,
    procedure = null,
    properties = null,
    tags = null,
    id = 0,
    dynamicStyle = "",
  ) {
    super.constructWindow(
      name,
      type,
      style,
      param | WindowParam.WINDOW_PARAM_EXPAND_TO_ACCOMMODATE_CHILDREN,
      context,
      rectangle,
      parent,
      procedure ?? toolTipNullProcedure,
      properties ?? void 0,
      tags ?? void 0,
      id,
      dynamicStyle,
    );
  }
};
