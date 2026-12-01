var CheckBoxController = class CheckBoxController extends SelectableController {
  static {
    __name(this, "CheckBoxController");
  }
  static TEXT_FIELD_NAME = "_CAPTION_TEXT";
  get caption() {
    return super.caption;
  }
  set caption(e) {
    super.caption = e;
    let t = this.getChildByName(CheckBoxController.TEXT_FIELD_NAME);
    if (t !== null) {
      t.caption = this.caption;
    }
  }
  update(e, t) {
    if (e === this)
      switch (t.type) {
        case WindowMouseEvent.DOWN:
          if (this.isSelected) {
            t.preventWindowOperation();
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
    return super.update(e, t);
  }
};
