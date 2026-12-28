var GiveReward = class GiveReward extends DefaultActionType {
  static {
    __name(this, "GiveReward");
  }
  static MAX_REWARDS = 20;
  static DEFAULT_REWARDS = 5;
  _prizeLimitOption = null;
  _prizeLimitCheckbox = null;
  _prizeLimitInput = null;
  _prizeLimitWarningText = null;
  _prizeLimitWarningHeight = 0;
  _rewardIntervalGroup = null;
  _rewardIntervalInput = null;
  _uniquePrizeCheckbox = null;
  _rewardList = null;
  _addRewardButton = null;
  _displayedRewards = GiveReward.DEFAULT_REWARDS;
  get code() {
    return ActionTypeCodes.GIVE_REWARD;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  validate() {
    let totalProbability = 0;
    let selected = this._uniquePrizeCheckbox.get(0).selected;
    for (let i = 0; i < this._rewardList.displayedRewards; i += 1) {
      let row = this._rewardList.getRow(i);
      let rewardError = this.validateReward(row, selected);
      if (rewardError != null) return rewardError;
      if (!selected && row.probabilityText !== "") {
        totalProbability += Number.parseInt(row.probabilityText, 10);
      }
    }
    return totalProbability > 100
      ? `The sum of probabilities cannot exceed 100. You now have ${totalProbability}.`
      : null;
  }
  readIntParamsFromForm() {
    let intParams = [];
    intParams.push(this._rewardIntervalGroup.selected);
    intParams.push(this._uniquePrizeCheckbox.get(0).selected ? 1 : 0);
    intParams.push(this._prizeLimitCheckbox.get(0).selected ? this._prizeLimitInput.value : 0);
    let intervalValue = Number.parseInt(this._rewardIntervalInput.text, 10);
    intParams.push(intervalValue >= 1 ? intervalValue : 1);
    return intParams;
  }
  readStringParamFromForm() {
    let rewardsData = "";
    for (let i = 0; i < this._rewardList.displayedRewards; i += 1) {
      let rewardData = this.getRewardData(this._rewardList.getRow(i));
      if (rewardData != null) {
        rewardsData += (rewardsData === "" ? "" : ";") + rewardData;
      }
    }
    return rewardsData;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._prizeLimitInput = presetManager.createNumberInput(new NumberInputParam(1, 1, 1e3, 60));
    let checkboxOptionParam = new CheckboxOptionParam(
      this.roomEvents.localization.getLocalizationWithParams("wiredfurni.params.prizelimit", "", "amount", ""),
      0,
    );
    checkboxOptionParam.extra1 = this._prizeLimitInput;
    this._prizeLimitCheckbox = presetManager.createCheckboxGroup([checkboxOptionParam], this.onPrizeLimitToggle);
    this._prizeLimitOption = this._prizeLimitCheckbox.get(0);
    let textParam = new TextParam(TextParam.MODE_MULTILINE, false);
    textParam.textColor = IlluminaWiredStyle.palette(wiredStyle.name)?.dark ? wiredStyle.redTextColor : 13369344;
    this._prizeLimitWarningText = presetManager.createText(
      "Reward limit not set. Make sure rewards are badges or non-tradeable items.",
      textParam,
    );
    this._prizeLimitWarningHeight = this._prizeLimitWarningText.window.height;
    let simpleListView = presetManager.createSimpleListView(true, [
      this._prizeLimitCheckbox,
      this._prizeLimitWarningText,
    ]);
    let section = presetManager.createSection("Reward limit", simpleListView);
    let intervalOptions = [
      new RadioButtonParam(0, "Once"),
      new RadioButtonParam(1, "1 / n Days"),
      new RadioButtonParam(2, "1 / n Hours"),
      new RadioButtonParam(3, "1 / n Mins"),
    ];
    this._rewardIntervalGroup = presetManager.createRadioGroup(intervalOptions, this.onRewardIntervalChange, 2);
    this._rewardIntervalInput = presetManager.createNamedTextInput(new TextInputParam("1", 4, null, 60, "0-9"), "n =");
    let intervalListView = presetManager.createSimpleListView(true, [
      this._rewardIntervalGroup,
      this._rewardIntervalInput,
    ]);
    let intervalSection = presetManager.createSection("How often can a user be rewarded", intervalListView);
    let uniqueRewardsOption = new CheckboxOptionParam("Unique Rewards?", 0);
    let text = presetManager.createText(
      "If checked each reward will be given once to each user. Probabilities are not in use.",
      new TextParam(TextParam.MODE_MULTILINE, false),
    );
    uniqueRewardsOption.extra2 = text;
    this._uniquePrizeCheckbox = presetManager.createCheckboxGroup([uniqueRewardsOption], this.onUniquePrizeToggle);
    let uniqueRewardsSection = presetManager.createSection("Unique Rewards", this._uniquePrizeCheckbox);
    this._rewardList = presetManager.createRewardList(GiveReward.MAX_REWARDS, this._displayedRewards);
    this._addRewardButton = presetManager.createTextualButtonPreset("Add reward", this.onAddReward);
    let sectionParam = new SectionParam();
    sectionParam.addHeaderOption(this._addRewardButton);
    let rewardsSection = presetManager.createSection("Rewards", this._rewardList, sectionParam);
    wiredUIBuilder.addElements(section, intervalSection, uniqueRewardsSection, rewardsSection);
    this.updatePrizeLimitState();
    this.onRewardIntervalChange(this._rewardIntervalGroup.selected);
  }
  onEditStart(triggerable) {
    this._rewardIntervalGroup.selected = triggerable.intParams[0] ?? 0;
    if (this._rewardIntervalGroup.selected > 0 && triggerable.intParams.length === 4) {
      this._rewardIntervalInput.text = String(triggerable.intParams[3]);
    } else {
      this._rewardIntervalInput.text = "1";
    }
    this.onRewardIntervalChange(this._rewardIntervalGroup.selected);
    let unique = triggerable.intParams[1] === 1;
    this._uniquePrizeCheckbox.get(0).selected = unique;
    this.setProbabilityVisibility(!unique);
    let prizeLimit = triggerable.intParams[2] ?? 0;
    if (prizeLimit > 0) {
      this._prizeLimitInput.value = prizeLimit;
      this._prizeLimitCheckbox.get(0).selected = true;
    } else {
      this._prizeLimitCheckbox.get(0).selected = false;
    }
    this.updatePrizeLimitState();
    this._displayedRewards = GiveReward.DEFAULT_REWARDS;
    let rewardEntries = triggerable.stringParam === "" ? [] : triggerable.stringParam.split(";");
    for (let i = 0; i < GiveReward.MAX_REWARDS; i += 1) {
      let row = this._rewardList.getRow(i);
      if (rewardEntries[i]) {
        this.setRewardData(row, rewardEntries[i]);
        this._displayedRewards = Math.max(this._displayedRewards, i + 1);
      } else {
        row.clear();
      }
    }
    this._rewardList.setDisplayedRewards(this._displayedRewards);
  }
  onPrizeLimitToggle = __name((optionIndex, selected) => {
    if (optionIndex === 0) {
      this.updatePrizeLimitState();
    }
  }, "onPrizeLimitToggle");
  updatePrizeLimitState() {
    let selected = this._prizeLimitCheckbox.get(0).selected;
    this._prizeLimitWarningText.visible = !selected;
    this._prizeLimitWarningText.window.height = selected ? 0 : this._prizeLimitWarningHeight;
  }
  onUniquePrizeToggle = __name((optionIndex, selected) => {
    if (optionIndex === 0) {
      this.setProbabilityVisibility(!selected);
    }
  }, "onUniquePrizeToggle");
  setProbabilityVisibility(enabled) {
    this._rewardList.setProbabilityEnabled(enabled);
  }
  onAddReward = __name(() => {
    this._displayedRewards = Math.min(GiveReward.MAX_REWARDS, this._displayedRewards + 1);
    this._rewardList.setDisplayedRewards(this._displayedRewards);
  }, "onAddReward");
  onRewardIntervalChange = __name((interval) => {
    this._rewardIntervalInput.disabled = interval === 0;
  }, "onRewardIntervalChange");
  validateReward(rewardRowPreset, unique) {
    let code = rewardRowPreset.code;
    let probabilityText = rewardRowPreset.probabilityText;
    if (code === "" && probabilityText === "") return null;
    if (code.indexOf(",") > 0) return "Product/badge codes must not contain ',' characters.";
    if (code.indexOf(";") > 0) return "Product/badge codes must not contain ';' characters.";
    let maxCodeLength = 100;
    if (code.length > maxCodeLength) return `Product/badge codes cannot contain more than ${maxCodeLength} characters.`;
    if (code === "")
      return "Remember to define product/badge codes for all rewards (fill all fields or leave all fields empty).";
    if (!unique) {
      if (probabilityText === "")
        return "Remember to define probabilities for all rewards (fill all fields or leave all fields empty).";
      if (Number.isNaN(Number(probabilityText))) return "Make sure are probabilities are numbers.";
      let probability = Number.parseInt(probabilityText, 10);
      if (probability < 1 || probability > 100) return "Make sure all probabilities are numbers between 1 and 100.";
    }
    return null;
  }
  getRewardData(rewardRowPreset) {
    let code = rewardRowPreset.code;
    let probabilityText = rewardRowPreset.probabilityText;
    let isBadge = rewardRowPreset.isBadge;
    code = this.replaceAll(code, ";", "");
    code = this.replaceAll(code, ",", "");
    if (code === "") return null;
    let probabilityValue = Number(probabilityText);
    let probability = Number.isNaN(probabilityValue) ? 0 : probabilityValue | 0;
    return `${isBadge ? "0" : "1"},${code},${probability}`;
  }
  setRewardData(rewardRowPreset, rewardData) {
    let parts = rewardData == null ? [] : rewardData.split(",");
    rewardRowPreset.code = parts[1] ?? "";
    rewardRowPreset.probabilityText = parts[2] ?? "";
    rewardRowPreset.isBadge = parts[0] === "0";
  }
  replaceAll(text, search, replacement) {
    let remaining = 100;
    for (
      ;
      text.indexOf(search) > -1 && ((text = text.replace(search, replacement)), (remaining -= 1), !(remaining < 1));
    );
    return text;
  }
};
