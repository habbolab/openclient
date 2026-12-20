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
  createHighlightBorder(container) {
    return this.fixAlignmentsAndAdd(this._highlightBorderTemplate, container);
  }
  createElementText(container) {
    return this.fixAlignmentsAndAdd(this._elementText, container);
  }
  createElementInput(container) {
    return this.fixAlignmentsAndAdd(this._elementInput, container);
  }
  createLinkContainer(container) {
    return this.fixAlignmentsAndAdd(this._linkContainer, container);
  }
  createExtraButton(container) {
    return this.fixAlignmentsAndAdd(this._extraButton, container);
  }
  fixAlignmentsAndAdd(windowModel, container) {
    let widthDelta = container.width - this._template.width;
    let clonedWindow = windowModel.clone();
    let param = windowModel.param;
    let x = windowModel.x;
    let width = windowModel.width;
    let horizontalScaleMode = param & WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK;
    if (horizontalScaleMode === WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_STRECH) {
      width += widthDelta;
    } else {
      if (horizontalScaleMode === WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MOVE) {
        x += widthDelta;
      } else {
        if (horizontalScaleMode === WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_CENTER) {
          if (
            container.width < windowModel.width &&
            windowModel.getParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT)
          ) {
            x = 0;
          } else {
            x = Math.floor(container.width / 2) - Math.floor(width / 2);
          }
        }
      }
    }
    clonedWindow.x = x;
    clonedWindow.width = width;
    container.addChild(clonedWindow);
    return clonedWindow;
  }
};
