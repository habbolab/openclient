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
  constructor(xml = null) {
    if (xml != null) {
      this.createFromXml(xml);
    }
  }
  createFromXml(xml) {
    this._id = getXmlAttribute(xml, "id");
    this._state = getXmlAttribute(xml, "state");
    this._precedence = getXmlIntAttribute(xml, "precedence");
    this._activePartSet = getXmlAttribute(xml, "activepartset");
    this._assetPartDefinition = getXmlAttribute(xml, "assetpartdefinition");
    this._lay = getXmlAttribute(xml, "lay");
    this._geometryType = getXmlAttribute(xml, "geometrytype");
    this._isMain = getXmlBooleanAttribute(xml, "main");
    this._isDefault = getXmlBooleanAttribute(xml, "isdefault");
    this._isAnimation = getXmlBooleanAttribute(xml, "animation");
    this._startFromFrameZero = getXmlAttribute(xml, "startfromframezero") === "true";
    this._preventHeadTurn = getXmlAttribute(xml, "preventheadturn") === "true";
    let xmlAttribute = getXmlAttribute(xml, "prevents");
    if (xmlAttribute !== "") {
      this._prevents = xmlAttribute.split(",");
    }
    for (let paramXml of getXmlChildren(xml, "param")) {
      let xmlAttribute = getXmlAttribute(paramXml, "id");
      let paramValue = getXmlAttribute(paramXml, "value");
      if (xmlAttribute === "default") {
        this._defaultParameterValue = paramValue;
      } else {
        this._params.set(xmlAttribute, paramValue);
      }
    }
    for (let typeXml of getXmlChildren(xml, "type")) {
      let xmlAttribute = getXmlAttribute(typeXml, "id");
      this._types.set(xmlAttribute, new ActionType(typeXml));
    }
  }
  setOffsets(size, direction, offset) {
    if (this._canvasOffsets == null) {
      this._canvasOffsets = new HabboMap();
    }
    let directionOffsets = this._canvasOffsets.getValue(size);
    if (directionOffsets == null) {
      directionOffsets = new HabboMap();
      this._canvasOffsets.add(size, directionOffsets);
    }
    directionOffsets.remove(direction);
    directionOffsets.add(direction, offset);
  }
  getOffsets(size, direction) {
    return this._canvasOffsets?.getValue(size)?.getValue(direction) ?? null;
  }
  getParameterValue(parameterId) {
    return parameterId === "" ? "" : (this._params.get(parameterId) ?? this._defaultParameterValue);
  }
  getTypePrevents(typeId) {
    return typeId === "" ? [] : (this._types.get(typeId)?.prevents ?? []);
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
  getPrevents(typeId = "") {
    return this._prevents.concat(this.getTypePrevents(typeId));
  }
  getPreventHeadTurn(typeId = "") {
    return typeId === "" ? this._preventHeadTurn : (this._types.get(typeId)?.preventHeadTurn ?? this._preventHeadTurn);
  }
  isAnimated(typeId) {
    return typeId === "" ? true : (this._types.get(typeId)?.isAnimated ?? true);
  }
  get startFromFrameZero() {
    return this._startFromFrameZero;
  }
  get params() {
    return this._params;
  }
  setGeometryType(geometryType) {
    this._geometryType = geometryType;
  }
  setState(state) {
    this._state = state;
  }
  setAssetPartDefinition(assetPartDefinition) {
    this._assetPartDefinition = assetPartDefinition;
  }
  copy() {
    let avatarActionDefinition = new AvatarActionDefinition();
    avatarActionDefinition._id = this._id;
    avatarActionDefinition._state = this._state;
    avatarActionDefinition._precedence = this._precedence;
    avatarActionDefinition._activePartSet = this._activePartSet;
    avatarActionDefinition._assetPartDefinition = this._assetPartDefinition;
    avatarActionDefinition._lay = this._lay;
    avatarActionDefinition._geometryType = this._geometryType;
    avatarActionDefinition._isMain = this._isMain;
    avatarActionDefinition._isDefault = this._isDefault;
    avatarActionDefinition._isAnimation = this._isAnimation;
    avatarActionDefinition._startFromFrameZero = this._startFromFrameZero;
    avatarActionDefinition._prevents = this._prevents.slice();
    avatarActionDefinition._preventHeadTurn = this._preventHeadTurn;
    avatarActionDefinition._canvasOffsets = this._canvasOffsets;
    avatarActionDefinition._types = this._types;
    avatarActionDefinition._params = this._params;
    avatarActionDefinition._defaultParameterValue = this._defaultParameterValue;
    return avatarActionDefinition;
  }
};
