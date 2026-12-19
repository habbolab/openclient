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
  _r3bad9641046051 = null;
  _referenceVariablesList = null;
  _referencePlaceholderList = null;
  _textPlaceholders = null;
  _variableLeaderboardContext = null;
  _r9a1055f623eb8e = null;
  _rc51ebfbdf4b853 = null;
  _rac602521cc690a = null;
  _rb5e16ee684b369 = null;
  constructor(e) {
    if (!e) return;
    let t = e.readInteger();
    for (let r = 0; r < t; r++)
      switch (e.readInteger()) {
        case WiredContextType._re1bcad43ccb0b8:
          this._roomVariablesList = new GroupList(e);
          break;
        case WiredContextType._r1702db2a2fb2d0:
          this._furniVariableInfo = new WiredUIInputPaths(e);
          break;
        case WiredContextType._r27a29ec3bd3be4:
          this._userVariableInfo = new ContextMenuList(e);
          break;
        case WiredContextType._rbe7d043bc5cb59:
          this._globalVariableInfo = new SpeechVisibilityContext(e);
          break;
        case WiredContextType._r128ea49240e47b: {
          let s = e.readInteger();
          for (let o = 0; o < s; o++) this._rulesetVariables.push(e.readInteger());
          break;
        }
        case WiredContextType.ROOM_VARIABLES_LIST:
          this._r3bad9641046051 = new AllVariablesInRoom(e);
          break;
        case WiredContextType.FURNI_VARIABLE_INFO:
          this._referenceVariablesList = new VariableInfoAndHolders(e);
          break;
        case WiredContextType.USER_VARIABLE_INFO:
          this._referencePlaceholderList = new VariableInfoAndHolders(e);
          break;
        case WiredContextType.GLOBAL_VARIABLE_INFO:
          this._textPlaceholders = new VariableInfoAndValue(e);
          break;
        case WiredContextType.REFERENCE_VARIABLES_LIST:
          this._r9a1055f623eb8e = new SharedVariableList(e);
          break;
        case WiredContextType.RULESET_VARIABLES:
          this._variableLeaderboardContext = VariableList.createFromMessage(e);
          break;
        case WiredContextType.REFERENCE_PLACEHOLDER_LIST:
          this._rc51ebfbdf4b853 = new SharedGlobalPlaceholderList(e);
          break;
        case WiredContextType.TEXT_PLACEHOLDERS:
          this._rac602521cc690a = new TextPlaceholders(e);
          break;
        case WiredContextType.VARIABLE_LEADERBOARD:
          this._rb5e16ee684b369 = new VariableLeaderboardContext(e);
          break;
      }
  }
  get roomVariablesList() {
    return this._r3bad9641046051;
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
    return this._r9a1055f623eb8e;
  }
  get referencePlaceholderList() {
    return this._rc51ebfbdf4b853;
  }
  get rulesetVariables() {
    return this._variableLeaderboardContext;
  }
  get textPlaceholders() {
    return this._rac602521cc690a;
  }
  get variableLeaderboardContext() {
    return this._rb5e16ee684b369;
  }
};
