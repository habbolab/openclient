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
  constructor(wrapper) {
    this._variableId = wrapper.readString();
    this._variableType = wrapper.readInteger();
    this._variableName = wrapper.readString();
    this._availabilityType = wrapper.readInteger();
    this._variableTarget = wrapper.readInteger();
    this._alwaysAvailable = wrapper.readBoolean();
    this._canCreateAndDelete = wrapper.readBoolean();
    this._hasValue = wrapper.readBoolean();
    this._canWriteValue = wrapper.readBoolean();
    this._canInterceptChanges = wrapper.readBoolean();
    this._isInvisible = wrapper.readBoolean();
    this._requiresExecutionContext = wrapper.readBoolean();
    this._canReadCreationTime = wrapper.readBoolean();
    this._canReadLastUpdateTime = wrapper.readBoolean();
    if (wrapper.readBoolean()) {
      this._textConnector = new HabboMap();
      let count = wrapper.readInteger();
      for (let i = 0; i < count; i++) {
        let key = wrapper.readInteger();
        let value = wrapper.readString();
        this._textConnector.add(key, value);
      }
      if (wrapper.readBoolean()) {
        this._textConnectorFallback = wrapper.readString();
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
