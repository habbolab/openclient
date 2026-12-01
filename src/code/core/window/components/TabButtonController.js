var TabButtonController = class TabButtonController extends SelectableController {
  static {
    __name(this, "TabButtonController");
  }
  static CONTENT_TAG = "TAB_BUTTON_CONTENT";
  static LABEL_TAG = "TAB_BUTTON_TITLE";
  static ICON_TAG = "TAB_BUTTON_ICON";
  get caption() {
    return super.caption;
  }
  set caption(e) {
    super.caption = e;
    let t = this.findChildByTag(TabButtonController.LABEL_TAG);
    if (t !== null) {
      t.caption = e;
    }
  }
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    a |= WindowParam.WINDOW_PARAM_INPUT_EVENT_PROCESSOR;
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
  }
  update(e, t) {
    if (t.type === WindowEvent.WINDOW_EVENT_CHILD_RESIZED) {
      WindowController.resizeToAccommodateChildren(this);
    }
    return super.update(e, t);
  }
};
