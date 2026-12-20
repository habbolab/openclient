var passwordFieldNullProcedure = __name((...args) => {}, "nullProcedure");
var PasswordFieldController = class extends TextFieldController {
  static {
    __name(this, "PasswordFieldController");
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
      procedure ?? passwordFieldNullProcedure,
      properties,
      tags,
      id,
      dynamicStyle,
    );
    this._field.displayAsPassword = true;
  }
};
