var RadioButtonController = class RadioButtonController extends SelectableController {
  static {
    __name(this, "RadioButtonController");
  }
  static TEXT_FIELD_NAME = "_CAPTION_TEXT";
  get caption() {
    return super.caption;
  }
  constructWindow(e, t, r, a, s, o, d, c, f = null, l = null, b = 0, _ = "") {
    a |= WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR;
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
  }
  set caption(e) {
    super.caption = e;
    let childByName = this.getChildByName(RadioButtonController.TEXT_FIELD_NAME);
    if (childByName !== null) {
      childByName.caption = this.caption;
    }
  }
  setRectangle(e, t, r, a) {
    super.setRectangle(e, t, r, a);
    let childByName = this.getChildByName(RadioButtonController.TEXT_FIELD_NAME);
    if (childByName !== null) {
      childByName.width = r;
    }
  }
};
