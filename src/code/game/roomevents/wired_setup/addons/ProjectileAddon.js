var ProjectileAddon = class extends DefaultAddonType {
  static {
    __name(this, "ProjectileAddon");
  }
  _newDirectionCheckbox = null;
  _directionalSystemDropdown = null;
  _directionalSystemImage = null;
  _shooterDirectionOverride = null;
  _bunnyHopCheckbox = null;
  _trajectoryGroup = null;
  _trajectoryExtraInput = null;
  _animationDistanceGroup = null;
  _distanceSelectionSection = null;
  _enableCustomAnimationTime = null;
  _animationTime = null;
  _distanceOptions = null;
  _increaseSpeedInput = null;
  _rotationOffsetSlider = null;
  _internalVariables = null;
  get code() {
    return AddonCodes.PROJECTILE;
  }
  get inputMode() {
    return DefaultAddonType.INPUTS_TYPE_UI_BUILDER;
  }
  onDirectionalSystemChange = __name((...e) => {
    let t = e[0];
    if (t != null) {
      this.onDirectionalIdSet(t.id);
    }
  }, "onDirectionalSystemChange");
  onDirectionalIdSet(e) {
    this._directionalSystemImage.assetUri = `wired_misc_directional_system_${e}_png`;
    this.roomEventsCtrl.updateSourceContainer(WiredInputSourcePicker.USER_SOURCE, 1);
  }
  newDirectionStateChanged = __name((e, t) => {
    this._rotationOffsetSlider.disabled = !t;
    this.roomEventsCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 0);
  }, "newDirectionStateChanged");
  animationDistanceModeChanged = __name((e) => {
    this._distanceSelectionSection.disabled = e === 0;
    this.roomEventsCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 1);
  }, "animationDistanceModeChanged");
  onShooterDirectionCheckboxChanged = __name((e, t) => {
    this.roomEventsCtrl.updateSourceContainer(WiredInputSourcePicker.USER_SOURCE, 1);
  }, "onShooterDirectionCheckboxChanged");
  buildInputs(e, t, r) {
    let a = e.createUsageInfoSection("${wiredfurni.params.projectile.usage_info}");
    this._directionalSystemDropdown = e.createNamedDropdown(
      new DropdownParam(
        "${wiredfurni.params.projectile.directional_system}",
        [
          new ExpandableDropdownOption(0, "${wiredfurni.params.projectile.directional_system.0}"),
          new ExpandableDropdownOption(1, "${wiredfurni.params.projectile.directional_system.1}"),
          new ExpandableDropdownOption(2, "${wiredfurni.params.projectile.directional_system.2}"),
          new ExpandableDropdownOption(3, "${wiredfurni.params.projectile.directional_system.3}"),
        ],
        this.onDirectionalSystemChange,
      ),
      "${wiredfurni.params.projectile.directional_system}",
    );
    this._directionalSystemImage = e.createBitmapWrapperPreset("wired_misc_directional_system_1_png");
    this._bunnyHopCheckbox = e.createCheckboxGroup([
      new CheckboxOptionParam("${wiredfurni.params.projectile.bunny_hop}"),
    ]);
    this._shooterDirectionOverride = e.createCheckboxGroup(
      [
        new CheckboxOptionParam(
          "${wiredfurni.params.projectile.change_shooter_direction}",
          0,
          null,
          this._bunnyHopCheckbox,
        ),
      ],
      this.onShooterDirectionCheckboxChanged,
    );
    let s = e.createSimpleListView(true, [
      this._directionalSystemDropdown,
      this._directionalSystemImage.alignCenter(),
      this._shooterDirectionOverride,
    ]);
    s.spacing = 10;
    let o = new CheckboxOptionParam("${wiredfurni.params.projectile.new_direction_enabled}");
    o.extra2 = s;
    this._newDirectionCheckbox = e.createCheckboxGroup([o], this.newDirectionStateChanged);
    let d = e.createSection(
      "${wiredfurni.params.projectile.direction}",
      this._newDirectionCheckbox,
      SectionParam.EXPANDED,
    );
    this._trajectoryExtraInput = e.createNamedNumberInput(
      new NumberInputParam(0, -1e3, 1e3),
      "${wiredfurni.params.projectile.animation_trajectory.trajectory.1.extra}",
    );
    let c = new TextParam(TextParam.MODE_MULTILINE);
    c.textColor = t.softTextColor;
    let f = e.createText("${wiredfurni.params.projectile.animation_trajectory.trajectory.0.info}", c);
    this._trajectoryGroup = e.createRadioGroup([
      new RadioButtonParam(0, "${wiredfurni.params.projectile.animation_trajectory.trajectory.0}", null, f),
      new RadioButtonParam(
        1,
        "${wiredfurni.params.projectile.animation_trajectory.trajectory.1}",
        null,
        this._trajectoryExtraInput,
      ),
    ]);
    let l = e.createSection("${wiredfurni.params.projectile.animation_trajectory.trajectory}", this._trajectoryGroup);
    this._animationDistanceGroup = e.createRadioGroup(
      [
        new RadioButtonParam(0, "${wiredfurni.params.projectile.animation_trajectory.distance.0}"),
        new RadioButtonParam(1, "${wiredfurni.params.projectile.animation_trajectory.distance.1}"),
        new RadioButtonParam(2, "${wiredfurni.params.projectile.animation_trajectory.distance.2}"),
      ],
      this.animationDistanceModeChanged,
    );
    let b = e.createSection(
      "${wiredfurni.params.projectile.animation_trajectory.distance}",
      this._animationDistanceGroup,
    );
    this._distanceSelectionSection = e.createValueOrVariableSection(
      1,
      this.mergedSourceOptions(1),
      "${wiredfurni.params.projectile.animation_trajectory.distance_selection}",
      -64,
      64,
    );
    let _ = e.createSimpleListView(true, [l, b, this._distanceSelectionSection]);
    let u = e.createSection("${wiredfurni.params.projectile.animation_trajectory}", _, SectionParam.COLLAPSED);
    this._animationTime = e.createValueOrVariableSection(
      0,
      this.mergedSourceOptions(0),
      "${wiredfurni.params.projectile.time_per_tile}",
      1,
      1e5,
    );
    this._distanceOptions = e.createCheckboxGroup([
      new CheckboxOptionParam("${wiredfurni.params.projectile.distance_x}", 0),
      new CheckboxOptionParam("${wiredfurni.params.projectile.distance_y}", 1),
      new CheckboxOptionParam("${wiredfurni.params.projectile.distance_z}", 2),
    ]);
    let p = e.createSection("${wiredfurni.params.projectile.distance_options}", this._distanceOptions);
    this._increaseSpeedInput = e.createNamedNumberInput(
      new NumberInputParam(0, 0, 1e5),
      "${wiredfurni.params.projectile.increase_speed}",
    );
    let m = e.createSection("${wiredfurni.params.projectile.increase_speed.title}", this._increaseSpeedInput);
    let v = e.createSimpleListView(true, [this._animationTime, p, m]);
    let w = new CheckboxOptionParam("${wiredfurni.params.projectile.override_animation_time}");
    w.extra2 = v;
    this._enableCustomAnimationTime = e.createCheckboxGroup([w]);
    let I = e.createSection(
      "${wiredfurni.params.projectile.animation_time}",
      this._enableCustomAnimationTime,
      SectionParam.COLLAPSED,
    );
    this._rotationOffsetSlider = e.createSliderSection(
      "wiredfurni.params.projectile.rotation_offset",
      "offset",
      SliderSection.CONVERTER_ECHO,
      0,
      7,
      1,
      false,
      SectionParam.COLLAPSED,
    );
    let C = [
      new SubVariableParam(0, "animation.tiles_travelled", true),
      new SubVariableParam(1, "animation.user_collisions", true),
      new SubVariableParam(2, "animation.furni_collisions", true),
      new SubVariableParam(3, "animation.position.x"),
      new SubVariableParam(4, "animation.position.y"),
      new SubVariableParam(5, "animation.position.altitude"),
      new SubVariableParam(6, "animation.is_travelling", true),
      new SubVariableParam(7, "animation.position"),
    ];
    this._internalVariables = e.createSubVariableCreator("wiredfurni.params.projectile.variable.", C);
    let W = e.createSection(
      "${wiredfurni.params.projectile.projectile.variables}",
      this._internalVariables,
      SectionParam.COLLAPSED,
    );
    r.addElements(a, d, u, I, this._rotationOffsetSlider, W, e.createSplitter());
  }
  onEditStart(e) {
    let t = e.variableIds[0];
    let r = e.variableIds[1];
    let a = e.getBoolean(0);
    let s = e.getInt(1);
    let o = e.getBoolean(2);
    let d = e.getInt(3);
    let c = e.getInt(4);
    let f = e.getInt(5);
    let l = e.getBoolean(6);
    let b = e.getBoolean(7);
    let _ = e.getBoolean(8);
    let u = e.getInt(9);
    let p = e.getInt(10);
    let m = e.getInt(11);
    let v = e.getBoolean(12);
    let w = e.getBoolean(13);
    let I = e.getInt(14);
    let C = e.getInt(15);
    let W = e.getInt(16);
    let T = e.getInt(17);
    let k = e.getInt(18);
    this._newDirectionCheckbox.get(0).selected = a;
    this._directionalSystemDropdown.selectedId = s;
    this._enableCustomAnimationTime.get(0).selected = o;
    this._animationTime.init(e.wiredContext.roomVariablesList, t, f, d, c);
    this._distanceOptions.get(0).selected = l;
    this._distanceOptions.get(1).selected = b;
    this._distanceOptions.get(2).selected = _;
    this._increaseSpeedInput.value = u;
    this._rotationOffsetSlider.value = p;
    this._internalVariables.mask = m;
    this._shooterDirectionOverride.get(0).selected = v;
    this._bunnyHopCheckbox.get(0).selected = w;
    this._animationDistanceGroup.selected = I;
    this._distanceSelectionSection.init(e.wiredContext.roomVariablesList, r, T, C, W);
    this._trajectoryGroup.selected = k === 0 ? 0 : 1;
    this._trajectoryExtraInput.value = k;
    this.newDirectionStateChanged(0, a);
    this.onDirectionalIdSet(s);
    this.animationDistanceModeChanged(I);
  }
  onEditInitialized() {
    this._animationTime.onEditInitialized();
    this._distanceSelectionSection.onEditInitialized();
  }
  readIntParamsFromForm() {
    let e = [];
    e.push(this._newDirectionCheckbox.get(0).selected ? 1 : 0);
    e.push(this._directionalSystemDropdown.selectedId);
    e.push(this._enableCustomAnimationTime.get(0).selected ? 1 : 0);
    e.push(this._animationTime.option);
    e.push(this._animationTime.numberValue);
    e.push(this._animationTime.target);
    e.push(this._distanceOptions.get(0).selected ? 1 : 0);
    e.push(this._distanceOptions.get(1).selected ? 1 : 0);
    e.push(this._distanceOptions.get(2).selected ? 1 : 0);
    e.push(this._increaseSpeedInput.value);
    e.push(this._rotationOffsetSlider.value);
    e.push(this._internalVariables.mask);
    e.push(this._shooterDirectionOverride.get(0).selected ? 1 : 0);
    e.push(this._bunnyHopCheckbox.get(0).selected ? 1 : 0);
    e.push(this._animationDistanceGroup.selected);
    e.push(this._distanceSelectionSection.option);
    e.push(this._distanceSelectionSection.numberValue);
    e.push(this._distanceSelectionSection.target);
    e.push(this._trajectoryGroup.selected === 1 ? this._trajectoryExtraInput.value : 0);
    return e;
  }
  readVariableIdsFromForm() {
    return [this._animationTime.finalizeSelection, this._distanceSelectionSection.finalizeSelection];
  }
  get widthModifier() {
    return 1.3;
  }
  get allowScrolling() {
    return true;
  }
  furniSelectionTitle(e) {
    return "wiredfurni.params.sources.furni.title.projectile";
  }
  userSelectionTitle(e) {
    return "wiredfurni.params.sources.users.title.shooter";
  }
  mergedSelectionTitle(e) {
    return e === 0
      ? "wiredfurni.params.sources.merged.title.variable_time_per_tile"
      : "wiredfurni.params.sources.merged.title.variable_animation_distance";
  }
  isInputSourceDisabled(e, t) {
    return t === WiredInputSourcePicker.MERGED_SOURCE
      ? e === 0
        ? !this._enableCustomAnimationTime.get(0).selected
        : this._animationDistanceGroup.selected === 0
      : t === WiredInputSourcePicker.USER_SOURCE
        ? !this._shooterDirectionOverride.get(0).selected || !this._newDirectionCheckbox.get(0).selected
        : false;
  }
  mergedSelections() {
    return [
      [1, 0],
      [2, 2],
    ];
  }
  setMergedType(e, t) {
    if (e === 0) {
      this._animationTime.target = t;
      return;
    }
    this._distanceSelectionSection.target = t;
  }
  getMergedType(e) {
    return e === 0 ? this._animationTime.target : this._distanceSelectionSection.target;
  }
  getCustomSourcesForMergedType(e) {
    return [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  hasCustomTypePicker(e) {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};
