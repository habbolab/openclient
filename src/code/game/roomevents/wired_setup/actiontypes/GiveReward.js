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
    let e = 0;
    let selected = this._uniquePrizeCheckbox.get(0).selected;
    for (let i = 0; i < this._rewardList.displayedRewards; i += 1) {
      let row = this._rewardList.getRow(i);
      let s = this.validateReward(row, selected);
      if (s != null) return s;
      if (!selected && row.probabilityText !== "") {
        e += Number.parseInt(row.probabilityText, 10);
      }
    }
    return e > 100 ? `The sum of probabilities cannot exceed 100. You now have ${e}.` : null;
  }
  readIntParamsFromForm() {
    let e = [];
    e.push(this._rewardIntervalGroup.selected);
    e.push(this._uniquePrizeCheckbox.get(0).selected ? 1 : 0);
    e.push(this._prizeLimitCheckbox.get(0).selected ? this._prizeLimitInput.value : 0);
    let t = Number.parseInt(this._rewardIntervalInput.text, 10);
    e.push(t >= 1 ? t : 1);
    return e;
  }
  readStringParamFromForm() {
    let e = "";
    for (let i = 0; i < this._rewardList.displayedRewards; i += 1) {
      let rewardData = this.getRewardData(this._rewardList.getRow(i));
      if (rewardData != null) {
        e += (e === "" ? "" : ";") + rewardData;
      }
    }
    return e;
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
    textParam.textColor = 13369344;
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
    let c = [
      new RadioButtonParam(0, "Once"),
      new RadioButtonParam(1, "1 / n Days"),
      new RadioButtonParam(2, "1 / n Hours"),
      new RadioButtonParam(3, "1 / n Mins"),
    ];
    this._rewardIntervalGroup = presetManager.createRadioGroup(c, this.onRewardIntervalChange, 2);
    this._rewardIntervalInput = presetManager.createNamedTextInput(new TextInputParam("1", 4, null, 60, "0-9"), "n =");
    let simpleListView2 = presetManager.createSimpleListView(true, [
      this._rewardIntervalGroup,
      this._rewardIntervalInput,
    ]);
    let section2 = presetManager.createSection("How often can a user be rewarded", simpleListView2);
    let checkboxOptionParam2 = new CheckboxOptionParam("Unique Rewards?", 0);
    let text = presetManager.createText(
      "If checked each reward will be given once to each user. Probabilities are not in use.",
      new TextParam(TextParam.MODE_MULTILINE, false),
    );
    checkboxOptionParam2.extra2 = text;
    this._uniquePrizeCheckbox = presetManager.createCheckboxGroup([checkboxOptionParam2], this.onUniquePrizeToggle);
    let section3 = presetManager.createSection("Unique Rewards", this._uniquePrizeCheckbox);
    this._rewardList = presetManager.createRewardList(GiveReward.MAX_REWARDS, this._displayedRewards);
    this._addRewardButton = presetManager.createTextualButtonPreset("Add reward", this.onAddReward);
    let sectionParam = new SectionParam();
    sectionParam.addHeaderOption(this._addRewardButton);
    let m = presetManager.createSection("Rewards", this._rewardList, sectionParam);
    wiredUIBuilder.addElements(section, section2, section3, m);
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
    let t = triggerable.intParams[1] === 1;
    this._uniquePrizeCheckbox.get(0).selected = t;
    this.setProbabilityVisibility(!t);
    let r = triggerable.intParams[2] ?? 0;
    if (r > 0) {
      this._prizeLimitInput.value = r;
      this._prizeLimitCheckbox.get(0).selected = true;
    } else {
      this._prizeLimitCheckbox.get(0).selected = false;
    }
    this.updatePrizeLimitState();
    this._displayedRewards = GiveReward.DEFAULT_REWARDS;
    let a = triggerable.stringParam === "" ? [] : triggerable.stringParam.split(";");
    for (let i = 0; i < GiveReward.MAX_REWARDS; i += 1) {
      let row = this._rewardList.getRow(i);
      if (a[i]) {
        this.setRewardData(row, a[i]);
        this._displayedRewards = Math.max(this._displayedRewards, i + 1);
      } else {
        row.clear();
      }
    }
    this._rewardList.setDisplayedRewards(this._displayedRewards);
  }
  onPrizeLimitToggle = __name((e, t) => {
    if (e === 0) {
      this.updatePrizeLimitState();
    }
  }, "onPrizeLimitToggle");
  updatePrizeLimitState() {
    let selected = this._prizeLimitCheckbox.get(0).selected;
    this._prizeLimitWarningText.visible = !selected;
    this._prizeLimitWarningText.window.height = selected ? 0 : this._prizeLimitWarningHeight;
  }
  onUniquePrizeToggle = __name((e, t) => {
    if (e === 0) {
      this.setProbabilityVisibility(!t);
    }
  }, "onUniquePrizeToggle");
  setProbabilityVisibility(e) {
    this._rewardList.setProbabilityEnabled(e);
  }
  onAddReward = __name(() => {
    this._displayedRewards = Math.min(GiveReward.MAX_REWARDS, this._displayedRewards + 1);
    this._rewardList.setDisplayedRewards(this._displayedRewards);
  }, "onAddReward");
  onRewardIntervalChange = __name((e) => {
    this._rewardIntervalInput.disabled = e === 0;
  }, "onRewardIntervalChange");
  validateReward(rewardRowPreset, t) {
    let code = rewardRowPreset.code;
    let probabilityText = rewardRowPreset.probabilityText;
    if (code === "" && probabilityText === "") return null;
    if (code.indexOf(",") > 0) return "Product/badge codes must not contain ',' characters.";
    if (code.indexOf(";") > 0) return "Product/badge codes must not contain ';' characters.";
    let s = 100;
    if (code.length > s) return `Product/badge codes cannot contain more than ${s} characters.`;
    if (code === "")
      return "Remember to define product/badge codes for all rewards (fill all fields or leave all fields empty).";
    if (!t) {
      if (probabilityText === "")
        return "Remember to define probabilities for all rewards (fill all fields or leave all fields empty).";
      if (Number.isNaN(Number(probabilityText))) return "Make sure are probabilities are numbers.";
      let o = Number.parseInt(probabilityText, 10);
      if (o < 1 || o > 100) return "Make sure all probabilities are numbers between 1 and 100.";
    }
    return null;
  }
  getRewardData(rewardRowPreset) {
    let t = rewardRowPreset.code;
    let probabilityText = rewardRowPreset.probabilityText;
    let isBadge = rewardRowPreset.isBadge;
    t = this.replaceAll(t, ";", "");
    t = this.replaceAll(t, ",", "");
    if (t === "") return null;
    let s = Number(probabilityText);
    let o = Number.isNaN(s) ? 0 : s | 0;
    return `${isBadge ? "0" : "1"},${t},${o}`;
  }
  setRewardData(rewardRowPreset, t) {
    let r = t == null ? [] : t.split(",");
    rewardRowPreset.code = r[1] ?? "";
    rewardRowPreset.probabilityText = r[2] ?? "";
    rewardRowPreset.isBadge = r[0] === "0";
  }
  replaceAll(e, t, r) {
    let a = 100;
    for (; e.indexOf(t) > -1 && ((e = e.replace(t, r)), (a -= 1), !(a < 1)););
    return e;
  }
};
