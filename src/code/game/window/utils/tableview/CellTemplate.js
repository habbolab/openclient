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
  constructor(e) {
    this._template = e;
    this._highlightBorderTemplate = e.findChildByName("highlight_border");
    this._elementText = e.findChildByName("element_text");
    this._elementInput = e.findChildByName("element_input");
    this._linkContainer = e.findChildByName("link_container");
    this._extraButton = e.findChildByName("extra_button");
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
  fixAlignmentsAndAdd(e, t) {
    let r = t.width - this._template.width;
    let a = e.clone();
    let s = e.param;
    let o = e.x;
    let d = e.width;
    let c = s & WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK;
    if (c === WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_STRECH) {
      d += r;
    } else {
      if (c === WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MOVE) {
        o += r;
      } else {
        if (c === WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_CENTER) {
          if (t.width < e.width && e.getParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)) {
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
