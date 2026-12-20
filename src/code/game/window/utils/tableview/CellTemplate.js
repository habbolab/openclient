var CellTemplate = class {
  static {
    __name(this, "CellTemplate");
  }
  _template;
  _highlightBorderTemplate;
  _elementText;
  _elementInput;
  _linkContainer;
  _extraButton;
  constructor(template) {
    this._template = template;
    this._highlightBorderTemplate = template.findChildByName("highlight_border");
    this._elementText = template.findChildByName("element_text");
    this._elementInput = template.findChildByName("element_input");
    this._linkContainer = template.findChildByName("link_container");
    this._extraButton = template.findChildByName("extra_button");
    this._template.removeChild(this._extraButton);
    this._template.removeChild(this._linkContainer);
    this._template.removeChild(this._elementInput);
    this._template.removeChild(this._elementText);
    this._template.removeChild(this._highlightBorderTemplate);
  }
  clone() {
    return this._template.clone();
  }
  createHighlightBorder(e) {
    return this.fixAlignmentsAndAdd(this._highlightBorderTemplate, e);
  }
  createElementText(e) {
    return this.fixAlignmentsAndAdd(this._elementText, e);
  }
  createElementInput(e) {
    return this.fixAlignmentsAndAdd(this._elementInput, e);
  }
  createLinkContainer(e) {
    return this.fixAlignmentsAndAdd(this._linkContainer, e);
  }
  createExtraButton(e) {
    return this.fixAlignmentsAndAdd(this._extraButton, e);
  }
  fixAlignmentsAndAdd(windowModel, t) {
    let r = t.width - this._template.width;
    let a = windowModel.clone();
    let param = windowModel.param;
    let o = windowModel.x;
    let d = windowModel.width;
    let c = param & WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK;
    if (c === WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_STRECH) {
      d += r;
    } else {
      if (c === WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MOVE) {
        o += r;
      } else {
        if (c === WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_CENTER) {
          if (
            t.width < windowModel.width &&
            windowModel.getParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)
          ) {
            o = 0;
          } else {
            o = Math.floor(t.width / 2) - Math.floor(d / 2);
          }
        }
      }
    }
    a.x = o;
    a.width = d;
    t.addChild(a);
    return a;
  }
};
