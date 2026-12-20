var NavigatorSearchView = class NavigatorSearchView {
  static {
    __name(this, "SearchView");
  }
  static FILTER_SELECTOR_INDEX_TO_MODE = [
    SearchFilterEnum.ANYTHING,
    SearchFilterEnum.ROOMNAME,
    SearchFilterEnum.OWNER,
    SearchFilterEnum.TAG,
    SearchFilterEnum.GROUP,
  ];
  static FILTER_MODE_TO_SELECTOR_INDEX = [0, 2, 1, 3, 4, 0];
  static INPUT_PLACEHOLDER_TEXTCOLOR = 10461087;
  static INPUT_TEXTCOLOR = 0;
  _navigator;
  _container = null;
  _inputField = null;
  _filterTypeDropMenu = null;
  _inputFieldPlaceholderText;
  constructor(navigator) {
    this._navigator = navigator;
    this._inputFieldPlaceholderText = this._navigator.localization.getLocalizationWithParams(
      "navigator.filter.input.placeholder",
      "filter rooms by...",
    );
  }
  set container(container) {
    this._container = container;
    this._filterTypeDropMenu = this._container.findChildByName("filter_type_drop_menu");
    this._inputField = this._container.findChildByName("search_input");
    this._inputField.addEventListener(WindowKeyboardEvent.WINDOW_EVENT_KEY_UP, this.keyUpHandler.bind(this));
    this._inputField.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, this.onInputChanged.bind(this));
    this._inputField.addEventListener(WindowEvent.WINDOW_EVENT_FOCUSED, this.onInputFocused.bind(this));
    let childByName = this._container.findChildByName("clear_search_button");
    if (childByName) {
      childByName.addEventListener(WindowMouseEvent.CLICK, this.onClearSearch.bind(this));
    }
    this.clear();
  }
  clear() {
    this.setInputToFilterPlaceHolder();
    if (this._filterTypeDropMenu) {
      this._filterTypeDropMenu.selection = SearchFilterEnum.DEFAULT;
    }
    if (this._container) {
      this._container.findChildByName("refreshButtonContainer").visible = false;
    }
  }
  setTextAndSearchModeFromFilter(e, t = "") {
    if (!this._inputField || !this._filterTypeDropMenu || !this._container) return;
    let r = SearchFilterEnum.filterInInput(e);
    if (r !== 0) {
      this._filterTypeDropMenu.selection = NavigatorSearchView.FILTER_MODE_TO_SELECTOR_INDEX[r];
      this._inputField.caption = e.substring(SearchFilterEnum.FILTER_PREFIX[r].length);
    } else {
      this._inputField.caption = e;
      this._filterTypeDropMenu.selection = SearchFilterEnum.DEFAULT;
    }
    if (t !== "" && t !== this._inputFieldPlaceholderText) {
      this._inputField.caption = t;
      this.setInputFieldTextFormattingToPlaceholder(true);
    } else {
      if (this._inputField.caption === "") {
        this.setInputToFilterPlaceHolder();
      } else {
        this.setInputFieldTextFormattingToPlaceholder(false);
      }
    }
    let childByName = this._container.findChildByName("search.clear.icon");
    if (this._inputField.caption.length !== 0 && this._inputField.caption !== this._inputFieldPlaceholderText) {
      this._container.findChildByName("refreshButtonContainer").visible = true;
      childByName.assetUri = "icons_close";
    } else {
      this._container.findChildByName("refreshButtonContainer").visible = false;
      childByName.assetUri = "common_small_pen";
    }
  }
  get currentInput() {
    return this._inputField?.caption ?? this._inputFieldPlaceholderText;
  }
  onClearSearch(event = null) {
    if (!this._inputField || !this._container) return;
    this._inputField.focus();
    this._inputField.caption = "";
    let childByName = this._container.findChildByName("search.clear.icon");
    childByName.assetUri = "common_small_pen";
  }
  keyUpHandler(e) {
    if (e.keyCode === Keyboard.ENTER && this._navigator.currentResults) {
      this._navigator.performSearch(this._navigator.currentResults.searchCodeOriginal, this.getFilterParameter());
    }
  }
  getFilterParameter() {
    return !this._filterTypeDropMenu || !this._inputField
      ? ""
      : SearchFilterEnum.FILTER_PREFIX[
          NavigatorSearchView.FILTER_SELECTOR_INDEX_TO_MODE[this._filterTypeDropMenu.selection]
        ] + this._inputField.caption;
  }
  setInputToFilterPlaceHolder() {
    if (this._inputField) {
      this.setInputFieldTextFormattingToPlaceholder(true);
      this._inputField.caption = this._inputFieldPlaceholderText;
    }
  }
  onInputFocused(event) {
    if (this._inputField) {
      this.setInputFieldTextFormattingToPlaceholder(false);
      if (this._inputField.caption === this._inputFieldPlaceholderText) {
        this._inputField.caption = "";
      }
    }
  }
  setInputFieldTextFormattingToPlaceholder(e) {
    if (this._inputField) {
      this._inputField.textColor = e
        ? NavigatorSearchView.INPUT_PLACEHOLDER_TEXTCOLOR
        : NavigatorSearchView.INPUT_TEXTCOLOR;
    }
  }
  onInputChanged(event) {}
};
