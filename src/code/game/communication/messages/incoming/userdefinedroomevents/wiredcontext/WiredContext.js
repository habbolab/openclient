var WiredContext = class WiredContext {
  static {
    __name(this, "WiredContext");
  }
  static EMPTY = new WiredContext(null);
  _roomVariablesList = null;
  _furniVariableInfo = null;
  _userVariableInfo = null;
  _globalVariableInfo = null;
  _rulesetVariables = [];
  _allVariablesInRoom = null;
  _referenceVariablesList = null;
  _referencePlaceholderList = null;
  _textPlaceholders = null;
  _variableLeaderboardContext = null;
  _sharedVariableList = null;
  _sharedGlobalPlaceholderList = null;
  _textPlaceholderList = null;
  _variableLeaderboard = null;
  constructor(wrapper) {
    if (!wrapper) return;
    let count = wrapper.readInteger();
    for (let i = 0; i < count; i++)
      switch (wrapper.readInteger()) {
        case WiredContextType.GROUP_LIST:
          this._roomVariablesList = new GroupList(wrapper);
          break;
        case WiredContextType.UI_INPUT_PATHS:
          this._furniVariableInfo = new WiredUIInputPaths(wrapper);
          break;
        case WiredContextType.CONTEXT_MENU_LIST:
          this._userVariableInfo = new ContextMenuList(wrapper);
          break;
        case WiredContextType.SPEECH_VISIBILITY:
          this._globalVariableInfo = new SpeechVisibilityContext(wrapper);
          break;
        case WiredContextType.RULESET_VARIABLE_IDS: {
          let count = wrapper.readInteger();
          for (let j = 0; j < count; j++) this._rulesetVariables.push(wrapper.readInteger());
          break;
        }
        case WiredContextType.ROOM_VARIABLES_LIST:
          this._allVariablesInRoom = new AllVariablesInRoom(wrapper);
          break;
        case WiredContextType.FURNI_VARIABLE_INFO:
          this._referenceVariablesList = new VariableInfoAndHolders(wrapper);
          break;
        case WiredContextType.USER_VARIABLE_INFO:
          this._referencePlaceholderList = new VariableInfoAndHolders(wrapper);
          break;
        case WiredContextType.GLOBAL_VARIABLE_INFO:
          this._textPlaceholders = new VariableInfoAndValue(wrapper);
          break;
        case WiredContextType.REFERENCE_VARIABLES_LIST:
          this._sharedVariableList = new SharedVariableList(wrapper);
          break;
        case WiredContextType.RULESET_VARIABLES:
          this._variableLeaderboardContext = VariableList.createFromMessage(wrapper);
          break;
        case WiredContextType.REFERENCE_PLACEHOLDER_LIST:
          this._sharedGlobalPlaceholderList = new SharedGlobalPlaceholderList(wrapper);
          break;
        case WiredContextType.TEXT_PLACEHOLDERS:
          this._textPlaceholderList = new TextPlaceholders(wrapper);
          break;
        case WiredContextType.VARIABLE_LEADERBOARD:
          this._variableLeaderboard = new VariableLeaderboardContext(wrapper);
          break;
      }
  }
  get roomVariablesList() {
    return this._allVariablesInRoom;
  }
  get furniVariableInfo() {
    return this._referenceVariablesList;
  }
  get userVariableInfo() {
    return this._referencePlaceholderList;
  }
  get globalVariableInfo() {
    return this._textPlaceholders;
  }
  get referenceVariablesList() {
    return this._sharedVariableList;
  }
  get referencePlaceholderList() {
    return this._sharedGlobalPlaceholderList;
  }
  get rulesetVariables() {
    return this._variableLeaderboardContext;
  }
  get textPlaceholders() {
    return this._textPlaceholderList;
  }
  get variableLeaderboardContext() {
    return this._variableLeaderboard;
  }
};
