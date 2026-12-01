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
    let t = this._uniquePrizeCheckbox.get(0).selected;
    for (let r = 0; r < this._rewardList.displayedRewards; r += 1) {
      let a = this._rewardList.getRow(r);
      let s = this.validateReward(a, t);
      if (s != null) return s;
      if (!t && a.probabilityText !== "") {
        e += Number.parseInt(a.probabilityText, 10);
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
    for (let t = 0; t < this._rewardList.displayedRewards; t += 1) {
      let r = this.getRewardData(this._rewardList.getRow(t));
      if (r != null) {
        e += (e === "" ? "" : ";") + r;
      }
    }
    return e;
  }
  buildInputs(e, t, r) {
    this._prizeLimitInput = e.createNumberInput(new NumberInputParam(1, 1, 1e3, 60));
    let a = new CheckboxOptionParam(
      this.roomEvents.localization.getLocalizationWithParams("wiredfurni.params.prizelimit", "", "amount", ""),
      0,
    );
    a.extra1 = this._prizeLimitInput;
    this._prizeLimitCheckbox = e.createCheckboxGroup([a], this.onPrizeLimitToggle);
    this._prizeLimitOption = this._prizeLimitCheckbox.get(0);
    let s = new TextParam(TextParam.MODE_MULTILINE, false);
    s.textColor = 13369344;
    this._prizeLimitWarningText = e.createText(
      "Reward limit not set. Make sure rewards are badges or non-tradeable items.",
      s,
    );
    this._prizeLimitWarningHeight = this._prizeLimitWarningText.window.height;
    let o = e.createSimpleListView(true, [this._prizeLimitCheckbox, this._prizeLimitWarningText]);
    let d = e.createSection("Reward limit", o);
    let c = [
      new RadioButtonParam(0, "Once"),
      new RadioButtonParam(1, "1 / n Days"),
      new RadioButtonParam(2, "1 / n Hours"),
      new RadioButtonParam(3, "1 / n Mins"),
    ];
    this._rewardIntervalGroup = e.createRadioGroup(c, this.onRewardIntervalChange, 2);
    this._rewardIntervalInput = e.createNamedTextInput(new TextInputParam("1", 4, null, 60, "0-9"), "n =");
    let f = e.createSimpleListView(true, [this._rewardIntervalGroup, this._rewardIntervalInput]);
    let l = e.createSection("How often can a user be rewarded", f);
    let b = new CheckboxOptionParam("Unique Rewards?", 0);
    let _ = e.createText(
      "If checked each reward will be given once to each user. Probabilities are not in use.",
      new TextParam(TextParam.MODE_MULTILINE, false),
    );
    b.extra2 = _;
    this._uniquePrizeCheckbox = e.createCheckboxGroup([b], this.onUniquePrizeToggle);
    let u = e.createSection("Unique Rewards", this._uniquePrizeCheckbox);
    this._rewardList = e.createRewardList(GiveReward.MAX_REWARDS, this._displayedRewards);
    this._addRewardButton = e.createTextualButtonPreset("Add reward", this.onAddReward);
    let p = new SectionParam();
    p.addHeaderOption(this._addRewardButton);
    let m = e.createSection("Rewards", this._rewardList, p);
    r.addElements(d, l, u, m);
    this.updatePrizeLimitState();
    this.onRewardIntervalChange(this._rewardIntervalGroup.selected);
  }
  onEditStart(e) {
    this._rewardIntervalGroup.selected = e.intParams[0] ?? 0;
    if (this._rewardIntervalGroup.selected > 0 && e.intParams.length === 4) {
      this._rewardIntervalInput.text = String(e.intParams[3]);
    } else {
      this._rewardIntervalInput.text = "1";
    }
    this.onRewardIntervalChange(this._rewardIntervalGroup.selected);
    let t = e.intParams[1] === 1;
    this._uniquePrizeCheckbox.get(0).selected = t;
    this.setProbabilityVisibility(!t);
    let r = e.intParams[2] ?? 0;
    if (r > 0) {
      this._prizeLimitInput.value = r;
      this._prizeLimitCheckbox.get(0).selected = true;
    } else {
      this._prizeLimitCheckbox.get(0).selected = false;
    }
    this.updatePrizeLimitState();
    this._displayedRewards = GiveReward.DEFAULT_REWARDS;
    let a = e.stringParam === "" ? [] : e.stringParam.split(";");
    for (let s = 0; s < GiveReward.MAX_REWARDS; s += 1) {
      let o = this._rewardList.getRow(s);
      if (a[s]) {
        this.setRewardData(o, a[s]);
        this._displayedRewards = Math.max(this._displayedRewards, s + 1);
      } else {
        o.clear();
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
    let e = this._prizeLimitCheckbox.get(0).selected;
    this._prizeLimitWarningText.visible = !e;
    this._prizeLimitWarningText.window.height = e ? 0 : this._prizeLimitWarningHeight;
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
  validateReward(e, t) {
    let r = e.code;
    let a = e.probabilityText;
    if (r === "" && a === "") return null;
    if (r.indexOf(",") > 0) return "Product/badge codes must not contain ',' characters.";
    if (r.indexOf(";") > 0) return "Product/badge codes must not contain ';' characters.";
    let s = 100;
    if (r.length > s) return `Product/badge codes cannot contain more than ${s} characters.`;
    if (r === "")
      return "Remember to define product/badge codes for all rewards (fill all fields or leave all fields empty).";
    if (!t) {
      if (a === "")
        return "Remember to define probabilities for all rewards (fill all fields or leave all fields empty).";
      if (Number.isNaN(Number(a))) return "Make sure are probabilities are numbers.";
      let o = Number.parseInt(a, 10);
      if (o < 1 || o > 100) return "Make sure all probabilities are numbers between 1 and 100.";
    }
    return null;
  }
  getRewardData(e) {
    let t = e.code;
    let r = e.probabilityText;
    let a = e.isBadge;
    t = this.replaceAll(t, ";", "");
    t = this.replaceAll(t, ",", "");
    if (t === "") return null;
    let s = Number(r);
    let o = Number.isNaN(s) ? 0 : s | 0;
    return `${a ? "0" : "1"},${t},${o}`;
  }
  setRewardData(e, t) {
    let r = t == null ? [] : t.split(",");
    e.code = r[1] ?? "";
    e.probabilityText = r[2] ?? "";
    e.isBadge = r[0] === "0";
  }
  replaceAll(e, t, r) {
    let a = 100;
    for (; e.indexOf(t) > -1 && ((e = e.replace(t, r)), (a -= 1), !(a < 1)););
    return e;
  }
};
