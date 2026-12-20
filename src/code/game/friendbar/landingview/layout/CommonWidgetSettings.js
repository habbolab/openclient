var CommonWidgetSettings = class CommonWidgetSettings {
  static {
    __name(this, "CommonWidgetSettings");
  }
  static TEXTCOLOR_DEFAULT = 4278190080;
  static ETCHINGCOLOR_DEFAULT = 4294967295;
  static ETCHINGPOSITION_DEFAULT = "bottom";
  static TEXT_COLOR_PROPERTY = "landing.view.common.textcolor";
  static ETCHINGCOLOR_CONFIGURATION_KEY = "landing.view.common.etchingcolor";
  static ETCHINGPOSITION_CONFIGURATION_KEY = "landing.view.common.etchingposition";
  _textColor = CommonWidgetSettings.TEXTCOLOR_DEFAULT;
  _etchingColor = CommonWidgetSettings.ETCHINGCOLOR_DEFAULT;
  _etchingPosition = CommonWidgetSettings.ETCHINGPOSITION_DEFAULT;
  constructor(landingView) {
    let property = landingView.getProperty(CommonWidgetSettings.TEXT_COLOR_PROPERTY);
    let etchingColor = landingView.getProperty(CommonWidgetSettings.ETCHINGCOLOR_CONFIGURATION_KEY);
    let etchingPosition = landingView.getProperty(CommonWidgetSettings.ETCHINGPOSITION_CONFIGURATION_KEY);
    if (property !== "") {
      this._textColor = Number.parseInt(property, 16);
    }
    if (etchingColor !== "") {
      this._etchingColor = Number.parseInt(etchingColor, 16);
    }
    if (etchingPosition !== "") {
      this._etchingPosition = etchingPosition;
    }
  }
  get isTextColorSet() {
    return this._textColor !== CommonWidgetSettings.TEXTCOLOR_DEFAULT;
  }
  get isEtchingColorSet() {
    return this._etchingColor !== CommonWidgetSettings.ETCHINGCOLOR_DEFAULT;
  }
  get isEtchingPositionSet() {
    return this._etchingPosition !== CommonWidgetSettings.ETCHINGPOSITION_DEFAULT;
  }
  get textColor() {
    return this._textColor;
  }
  get etchingColor() {
    return this._etchingColor;
  }
  get etchingPosition() {
    return this._etchingPosition;
  }
};
