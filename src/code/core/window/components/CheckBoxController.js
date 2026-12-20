var CheckBoxController = class CheckBoxController extends SelectableController {
  static {
    __name(this, "CheckBoxController");
  }
  static TEXT_FIELD_NAME = "_CAPTION_TEXT";
  get caption() {
    return super.caption;
  }
  set caption(caption) {
    super.caption = caption;
    let childByName = this.getChildByName(CheckBoxController.TEXT_FIELD_NAME);
    if (childByName !== null) {
      childByName.caption = this.caption;
    }
  }
  update(windowController, windowEvent) {
    if (windowController === this)
      switch (windowEvent.type) {
        case WindowMouseEvent.DOWN:
          if (this.isSelected) {
            windowEvent.preventWindowOperation();
          }
          break;
        case WindowMouseEvent.UP:
          if (this.isSelected) {
            this.unselect();
          } else {
            this.select();
          }
          break;
      }
    return super.update(windowController, windowEvent);
  }
};
