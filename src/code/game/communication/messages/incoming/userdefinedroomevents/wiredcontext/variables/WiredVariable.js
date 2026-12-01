var WiredVariable = class {
  static {
    __name(this, "WiredVariable");
  }
  static NO_VARIABLE_ID = "n";
  _alwaysAvailable;
  _availabilityType;
  _canCreateAndDelete;
  _canInterceptChanges;
  _canReadCreationTime;
  _canReadLastUpdateTime;
  _canWriteValue;
  _hasValue;
  _isInvisible;
  _requiresExecutionContext;
  _textConnector;
  _textConnectorFallback = null;
  _variableId;
  _variableName;
  _variableTarget;
  _variableType;
  constructor(e) {
    this._variableId = e.readString();
    this._variableType = e.readInteger();
    this._variableName = e.readString();
    this._availabilityType = e.readInteger();
    this._variableTarget = e.readInteger();
    this._alwaysAvailable = e.readBoolean();
    this._canCreateAndDelete = e.readBoolean();
    this._hasValue = e.readBoolean();
    this._canWriteValue = e.readBoolean();
    this._canInterceptChanges = e.readBoolean();
    this._isInvisible = e.readBoolean();
    this._requiresExecutionContext = e.readBoolean();
    this._canReadCreationTime = e.readBoolean();
    this._canReadLastUpdateTime = e.readBoolean();
    if (e.readBoolean()) {
      this._textConnector = new HabboMap();
      let t = e.readInteger();
      for (let r = 0; r < t; r++) {
        let a = e.readInteger();
        let s = e.readString();
        this._textConnector.add(a, s);
      }
      if (e.readBoolean()) {
        this._textConnectorFallback = e.readString();
      }
    } else this._textConnector = null;
  }
  get variableId() {
    return this._variableId;
  }
  get variableType() {
    return this._variableType;
  }
  get variableName() {
    return this._variableName;
  }
  get availabilityType() {
    return this._availabilityType;
  }
  get variableTarget() {
    return this._variableTarget;
  }
  get alwaysAvailable() {
    return this._alwaysAvailable;
  }
  get canCreateAndDelete() {
    return this._canCreateAndDelete;
  }
  get hasValue() {
    return this._hasValue;
  }
  get canWriteValue() {
    return this._canWriteValue;
  }
  get canInterceptChanges() {
    return this._canInterceptChanges;
  }
  get isInvisible() {
    return this._isInvisible;
  }
  get requiresExecutionContext() {
    return this._requiresExecutionContext;
  }
  get hasTextConnectorFallback() {
    return this._textConnectorFallback != null;
  }
  get textConnectorFallback() {
    return this._textConnectorFallback;
  }
  get isStored() {
    return this._availabilityType < 100;
  }
  get canReadCreationTime() {
    return this._canReadCreationTime;
  }
  get canReadLastUpdateTime() {
    return this._canReadLastUpdateTime;
  }
  get hasTextConnector() {
    return this._textConnector !== null;
  }
  get textConnector() {
    return this._textConnector;
  }
  get isPersisted() {
    return (
      this._availabilityType === WiredVariableAvailabilityType.PERMANENT ||
      this._availabilityType === WiredVariableAvailabilityType.PERMANENT_SHARED ||
      this._availabilityType === WiredVariableAvailabilityType.REFERENCE
    );
  }
};
