var RadioGroupPreset = class extends WiredUIPreset {
  static {
    __name(this, "RadioGroupPreset");
  }
  _container;
  _radioButtons;
  _onChange = null;
  _rowLists = null;
  _columns = 0;
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
  }
  setupPreset(radioButtonParams, onChange, columns = 1) {
    this._container = this._presetManager.createLayout("radio_group_view");
    this._columns = columns;
    let rowList = null;
    if (this._columns > 0) {
      this._rowLists = [];
    }
    this._radioButtons = [];
    let rowIndex = -1;
    let columnIndex = 0;
    for (let radioButtonParam of radioButtonParams) {
      let isLast = radioButtonParams[radioButtonParams.length - 1] === radioButtonParam;
      let radioButton = this._presetManager.createRadioButton(radioButtonParam, isLast);
      this._radioButtons.push(radioButton);
      if (columns > 1) {
        if (columnIndex === 0) {
          rowList = this._presetManager.createLayout("horizontal_list_view");
          rowList.spacing = this._presetWiredStyle.genericHorizontalSpacing;
          this._rowLists.push(rowList);
          this.itemList.addListItem(rowList);
          rowIndex += 1;
        }
        rowList.addListItem(radioButton.window);
        radioButton.layoutRowIndex = rowIndex;
        radioButton.layoutColumnIndex = columnIndex;
        radioButton.spanRemainingWidth = radioButtonParam.newLine;
        if (radioButtonParam.newLine || columnIndex === columns - 1) {
          columnIndex = 0;
        } else {
          columnIndex += 1;
        }
      } else {
        this.itemList.addListItem(radioButton.window);
      }
      if (onChange != null) {
        radioButton.radioButton.addEventListener(WindowEvent.WINDOW_EVENT_SELECTED, this.onSelectionChange);
      }
    }
    this.selected = 0;
    this._onChange = onChange;
  }
  onSelectionChange = __name((...args) => {
    this._onChange?.(this.selected);
  }, "onSelectionChange");
  get selected() {
    return this._container.getSelected().id;
  }
  set selected(id) {
    let optionButton = this._container.findChildByName(RadioButtonPreset.OPTION_PREFIX + id);
    if (optionButton != null) {
      this._container.setSelected(optionButton);
    }
  }
  setOptionDisabled(index, disabled) {
    this._radioButtons[index].disabled = disabled;
  }
  get(index) {
    return this._radioButtons[index];
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._container.width = width;
    this.itemList.width = width;
    let columnWidth = Math.trunc(
      (width - (this._columns - 1) * this._presetWiredStyle.genericHorizontalSpacing) / this._columns,
    );
    if (this._columns > 1)
      for (let rowList of this._rowLists) {
        rowList.height = 0;
        rowList.width = width;
      }
    for (let radioButton of this._radioButtons) {
      let buttonWidth = columnWidth;
      if (this._columns > 1 && radioButton.spanRemainingWidth) {
        let columnStart =
          radioButton.layoutColumnIndex * columnWidth +
          radioButton.layoutColumnIndex * this._presetWiredStyle.genericHorizontalSpacing;
        buttonWidth = Math.max(columnWidth, width - columnStart);
      }
      radioButton.resizeToWidth(buttonWidth);
      if (this._columns > 1) {
        let rowList = this._rowLists[radioButton.layoutRowIndex];
        if (radioButton.window.height > rowList.height) {
          rowList.height = radioButton.window.height;
        }
      }
    }
  }
  get itemList() {
    return this._container.findChildByName("radio_button_list");
  }
  get window() {
    return this._container;
  }
  get childPresets() {
    return this._radioButtons.slice();
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
      this._radioButtons = null;
      this._onChange = null;
      this._rowLists = null;
    }
  }
};
