var passwordFieldNullProcedure = __name((...i) => {}, "nullProcedure");
var PasswordFieldController = class extends TextFieldController {
  static {
    __name(this, "PasswordFieldController");
  }
  constructWindow(e, t, r, a, s, o, d, c, f = null, l = null, b = 0, _ = "") {
    super.constructWindow(e, t, r, a, s, o, d, c ?? passwordFieldNullProcedure, f, l, b, _);
    this._field.displayAsPassword = true;
  }
};
