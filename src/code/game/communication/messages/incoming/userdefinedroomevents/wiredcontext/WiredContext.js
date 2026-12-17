var WiredContext = class WiredContext {
  static {
    __name(this, "WiredContext");
  }
  static EMPTY = new WiredContext(null);
  _roomVariablesList = null;
  _furniVariableInfo = null;
  _userVariableInfo = null;
  _globalVariableInfo = null;
  _rulesetVariables = null;
  _referenceVariablesList = null;
  _referencePlaceholderList = null;
  _textPlaceholders = null;
  _variableLeaderboardContext = null;
  constructor(e) {
    if (!e) return;
    let t = e.readInteger();
    for (let r = 0; r < t; r++)
      switch (e.readInteger()) {
        case WiredContextType.ROOM_VARIABLES_LIST:
          this._roomVariablesList = new AllVariablesInRoom(e);
          break;
        case WiredContextType.FURNI_VARIABLE_INFO:
          this._furniVariableInfo = new VariableInfoAndHolders(e);
          break;
        case WiredContextType.USER_VARIABLE_INFO:
          this._userVariableInfo = new VariableInfoAndHolders(e);
          break;
        case WiredContextType.GLOBAL_VARIABLE_INFO:
          this._globalVariableInfo = new VariableInfoAndValue(e);
          break;
        case WiredContextType.REFERENCE_VARIABLES_LIST:
          this._referenceVariablesList = new SharedVariableList(e);
          break;
        case WiredContextType.RULESET_VARIABLES:
          this._rulesetVariables = VariableList.createFromMessage(e);
          break;
        case WiredContextType.REFERENCE_PLACEHOLDER_LIST:
          this._referencePlaceholderList = new SharedGlobalPlaceholderList(e);
          break;
        case WiredContextType.TEXT_PLACEHOLDERS:
          this._textPlaceholders = new TextPlaceholders(e);
          break;
        case WiredContextType.VARIABLE_LEADERBOARD:
          this._variableLeaderboardContext = new VariableLeaderboardContext(e);
          break;
        // patch 080-protocol-140-compat
        case WiredContextType.GROUP_LIST: {
          let s = e.readInteger();
          for (let o = 0; o < s; o++) {
            e.readInteger();
            e.readString();
          }
          break;
        }
        case WiredContextType.MENU_PATHS: {
          let s = e.readInteger();
          for (let o = 0; o < s; o++) e.readString();
          break;
        }
        case WiredContextType.MENU_ITEMS: {
          let s = e.readInteger();
          for (let o = 0; o < s; o++) {
            e.readInteger();
            e.readString();
            e.readBoolean();
          }
          break;
        }
        case WiredContextType.FLAG:
          e.readBoolean();
          break;
        case WiredContextType.ID_LIST: {
          let s = e.readInteger();
          for (let o = 0; o < s; o++) e.readInteger();
          break;
        }
        // end patch 080-protocol-140-compat
      }
  }
  get roomVariablesList() {
    return this._roomVariablesList;
  }
  get furniVariableInfo() {
    return this._furniVariableInfo;
  }
  get userVariableInfo() {
    return this._userVariableInfo;
  }
  get globalVariableInfo() {
    return this._globalVariableInfo;
  }
  get referenceVariablesList() {
    return this._referenceVariablesList;
  }
  get referencePlaceholderList() {
    return this._referencePlaceholderList;
  }
  get rulesetVariables() {
    return this._rulesetVariables;
  }
  get textPlaceholders() {
    return this._textPlaceholders;
  }
  get variableLeaderboardContext() {
    return this._variableLeaderboardContext;
  }
};
