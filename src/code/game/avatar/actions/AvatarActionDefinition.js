var AvatarActionDefinition = class AvatarActionDefinition {
  static {
    __name(this, "ActionDefinition");
  }
  _id = "";
  _state = "";
  _precedence = 0;
  _activePartSet = "";
  _assetPartDefinition = "";
  _lay = "";
  _geometryType = "";
  _isMain = false;
  _isDefault = false;
  _isAnimation = false;
  _startFromFrameZero = false;
  _prevents = [];
  _preventHeadTurn = false;
  _canvasOffsets = null;
  _types = new Map();
  _params = new Map();
  _defaultParameterValue = "";
  constructor(e = null) {
    if (e != null) {
      this.createFromXml(e);
    }
  }
  createFromXml(e) {
    this._id = getXmlAttribute(e, "id");
    this._state = getXmlAttribute(e, "state");
    this._precedence = getXmlIntAttribute(e, "precedence");
    this._activePartSet = getXmlAttribute(e, "activepartset");
    this._assetPartDefinition = getXmlAttribute(e, "assetpartdefinition");
    this._lay = getXmlAttribute(e, "lay");
    this._geometryType = getXmlAttribute(e, "geometrytype");
    this._isMain = getXmlBooleanAttribute(e, "main");
    this._isDefault = getXmlBooleanAttribute(e, "isdefault");
    this._isAnimation = getXmlBooleanAttribute(e, "animation");
    this._startFromFrameZero = getXmlAttribute(e, "startfromframezero") === "true";
    this._preventHeadTurn = getXmlAttribute(e, "preventheadturn") === "true";
    let t = getXmlAttribute(e, "prevents");
    if (t !== "") {
      this._prevents = t.split(",");
    }
    for (let r of getXmlChildren(e, "param")) {
      let a = getXmlAttribute(r, "id");
      let s = getXmlAttribute(r, "value");
      if (a === "default") {
        this._defaultParameterValue = s;
      } else {
        this._params.set(a, s);
      }
    }
    for (let r of getXmlChildren(e, "type")) {
      let a = getXmlAttribute(r, "id");
      this._types.set(a, new ActionType(r));
    }
  }
  setOffsets(e, t, r) {
    if (this._canvasOffsets == null) {
      this._canvasOffsets = new HabboMap();
    }
    let a = this._canvasOffsets.getValue(e);
    if (a == null) {
      a = new HabboMap();
      this._canvasOffsets.add(e, a);
    }
    a.remove(t);
    a.add(t, r);
  }
  getOffsets(e, t) {
    return this._canvasOffsets?.getValue(e)?.getValue(t) ?? null;
  }
  getParameterValue(e) {
    return e === "" ? "" : (this._params.get(e) ?? this._defaultParameterValue);
  }
  getTypePrevents(e) {
    return e === "" ? [] : (this._types.get(e)?.prevents ?? []);
  }
  get id() {
    return this._id;
  }
  get state() {
    return this._state;
  }
  get precedence() {
    return this._precedence;
  }
  get activePartSet() {
    return this._activePartSet;
  }
  get isMain() {
    return this._isMain;
  }
  get isDefault() {
    return this._isDefault;
  }
  get assetPartDefinition() {
    return this._assetPartDefinition;
  }
  get lay() {
    return this._lay;
  }
  get geometryType() {
    return this._geometryType;
  }
  get isAnimation() {
    return this._isAnimation;
  }
  getPrevents(e = "") {
    return this._prevents.concat(this.getTypePrevents(e));
  }
  getPreventHeadTurn(e = "") {
    return e === "" ? this._preventHeadTurn : (this._types.get(e)?.preventHeadTurn ?? this._preventHeadTurn);
  }
  isAnimated(e) {
    return e === "" ? true : (this._types.get(e)?.isAnimated ?? true);
  }
  get startFromFrameZero() {
    return this._startFromFrameZero;
  }
  get params() {
    return this._params;
  }
  setGeometryType(e) {
    this._geometryType = e;
  }
  setState(e) {
    this._state = e;
  }
  setAssetPartDefinition(e) {
    this._assetPartDefinition = e;
  }
  copy() {
    let e = new AvatarActionDefinition();
    e._id = this._id;
    e._state = this._state;
    e._precedence = this._precedence;
    e._activePartSet = this._activePartSet;
    e._assetPartDefinition = this._assetPartDefinition;
    e._lay = this._lay;
    e._geometryType = this._geometryType;
    e._isMain = this._isMain;
    e._isDefault = this._isDefault;
    e._isAnimation = this._isAnimation;
    e._startFromFrameZero = this._startFromFrameZero;
    e._prevents = this._prevents.slice();
    e._preventHeadTurn = this._preventHeadTurn;
    e._canvasOffsets = this._canvasOffsets;
    e._types = this._types;
    e._params = this._params;
    e._defaultParameterValue = this._defaultParameterValue;
    return e;
  }
};
