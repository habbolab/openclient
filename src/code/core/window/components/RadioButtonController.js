var RadioButtonController = class RadioButtonController extends SelectableController {
  static {
    __name(this, "RadioButtonController");
  }
  static TEXT_FIELD_NAME = "_CAPTION_TEXT";
  get caption() {
    return super.caption;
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
    param |= WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR;
    super.constructWindow(
      name,
      type,
      style,
      param,
      context,
      rectangle,
      parent,
      procedure,
      properties,
      tags,
      id,
      dynamicStyle,
    );
  }
  set caption(caption) {
    super.caption = caption;
    let childByName = this.getChildByName(RadioButtonController.TEXT_FIELD_NAME);
    if (childByName !== null) {
      childByName.caption = this.caption;
    }
  }
  setRectangle(x, y, width, height) {
    super.setRectangle(x, y, width, height);
    let childByName = this.getChildByName(RadioButtonController.TEXT_FIELD_NAME);
    if (childByName !== null) {
      childByName.width = width;
    }
  }
};
