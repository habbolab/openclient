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
  onDirectionalSystemChange = __name((...args) => {
    let option = args[0];
    if (option != null) {
      this.onDirectionalIdSet(option.id);
    }
  }, "onDirectionalSystemChange");
  onDirectionalIdSet(event) {
    this._directionalSystemImage.assetUri = `wired_misc_directional_system_${event}_png`;
    this.roomEventsCtrl.updateSourceContainer(WiredInputSourcePicker.USER_SOURCE, 1);
  }
  newDirectionStateChanged = __name((checkboxId, selected) => {
    this._rotationOffsetSlider.disabled = !selected;
    this.roomEventsCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 0);
  }, "newDirectionStateChanged");
  animationDistanceModeChanged = __name((mode) => {
    this._distanceSelectionSection.disabled = mode === 0;
    this.roomEventsCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, 1);
  }, "animationDistanceModeChanged");
  onShooterDirectionCheckboxChanged = __name((checkboxId, selected) => {
    this.roomEventsCtrl.updateSourceContainer(WiredInputSourcePicker.USER_SOURCE, 1);
  }, "onShooterDirectionCheckboxChanged");
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let usageInfoSection = presetManager.createUsageInfoSection("${wiredfurni.params.projectile.usage_info}");
    this._directionalSystemDropdown = presetManager.createNamedDropdown(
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
    this._directionalSystemImage = presetManager.createBitmapWrapperPreset("wired_misc_directional_system_1_png");
    this._bunnyHopCheckbox = presetManager.createCheckboxGroup([
      new CheckboxOptionParam("${wiredfurni.params.projectile.bunny_hop}"),
    ]);
    this._shooterDirectionOverride = presetManager.createCheckboxGroup(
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
    let simpleListView = presetManager.createSimpleListView(true, [
      this._directionalSystemDropdown,
      this._directionalSystemImage.alignCenter(),
      this._shooterDirectionOverride,
    ]);
    simpleListView.spacing = 10;
    let checkboxOptionParam = new CheckboxOptionParam("${wiredfurni.params.projectile.new_direction_enabled}");
    checkboxOptionParam.extra2 = simpleListView;
    this._newDirectionCheckbox = presetManager.createCheckboxGroup(
      [checkboxOptionParam],
      this.newDirectionStateChanged,
    );
    let section = presetManager.createSection(
      "${wiredfurni.params.projectile.direction}",
      this._newDirectionCheckbox,
      SectionParam.EXPANDED,
    );
    this._trajectoryExtraInput = presetManager.createNamedNumberInput(
      new NumberInputParam(0, -1e3, 1e3),
      "${wiredfurni.params.projectile.animation_trajectory.trajectory.1.extra}",
    );
    let textParam = new TextParam(TextParam.MODE_MULTILINE);
    textParam.textColor = wiredStyle.softTextColor;
    let text = presetManager.createText(
      "${wiredfurni.params.projectile.animation_trajectory.trajectory.0.info}",
      textParam,
    );
    this._trajectoryGroup = presetManager.createRadioGroup([
      new RadioButtonParam(0, "${wiredfurni.params.projectile.animation_trajectory.trajectory.0}", null, text),
      new RadioButtonParam(
        1,
        "${wiredfurni.params.projectile.animation_trajectory.trajectory.1}",
        null,
        this._trajectoryExtraInput,
      ),
    ]);
    let trajectorySection = presetManager.createSection(
      "${wiredfurni.params.projectile.animation_trajectory.trajectory}",
      this._trajectoryGroup,
    );
    this._animationDistanceGroup = presetManager.createRadioGroup(
      [
        new RadioButtonParam(0, "${wiredfurni.params.projectile.animation_trajectory.distance.0}"),
        new RadioButtonParam(1, "${wiredfurni.params.projectile.animation_trajectory.distance.1}"),
        new RadioButtonParam(2, "${wiredfurni.params.projectile.animation_trajectory.distance.2}"),
      ],
      this.animationDistanceModeChanged,
    );
    let distanceSection = presetManager.createSection(
      "${wiredfurni.params.projectile.animation_trajectory.distance}",
      this._animationDistanceGroup,
    );
    this._distanceSelectionSection = presetManager.createValueOrVariableSection(
      1,
      this.mergedSourceOptions(1),
      "${wiredfurni.params.projectile.animation_trajectory.distance_selection}",
      -64,
      64,
    );
    let animationTrajectoryList = presetManager.createSimpleListView(true, [
      trajectorySection,
      distanceSection,
      this._distanceSelectionSection,
    ]);
    let animationTrajectorySection = presetManager.createSection(
      "${wiredfurni.params.projectile.animation_trajectory}",
      animationTrajectoryList,
      SectionParam.COLLAPSED,
    );
    this._animationTime = presetManager.createValueOrVariableSection(
      0,
      this.mergedSourceOptions(0),
      "${wiredfurni.params.projectile.time_per_tile}",
      1,
      1e5,
    );
    this._distanceOptions = presetManager.createCheckboxGroup([
      new CheckboxOptionParam("${wiredfurni.params.projectile.distance_x}", 0),
      new CheckboxOptionParam("${wiredfurni.params.projectile.distance_y}", 1),
      new CheckboxOptionParam("${wiredfurni.params.projectile.distance_z}", 2),
    ]);
    let distanceOptionsSection = presetManager.createSection(
      "${wiredfurni.params.projectile.distance_options}",
      this._distanceOptions,
    );
    this._increaseSpeedInput = presetManager.createNamedNumberInput(
      new NumberInputParam(0, 0, 1e5),
      "${wiredfurni.params.projectile.increase_speed}",
    );
    let increaseSpeedSection = presetManager.createSection(
      "${wiredfurni.params.projectile.increase_speed.title}",
      this._increaseSpeedInput,
    );
    let customAnimationTimeList = presetManager.createSimpleListView(true, [
      this._animationTime,
      distanceOptionsSection,
      increaseSpeedSection,
    ]);
    let overrideAnimationTimeOption = new CheckboxOptionParam(
      "${wiredfurni.params.projectile.override_animation_time}",
    );
    overrideAnimationTimeOption.extra2 = customAnimationTimeList;
    this._enableCustomAnimationTime = presetManager.createCheckboxGroup([overrideAnimationTimeOption]);
    let animationTimeSection = presetManager.createSection(
      "${wiredfurni.params.projectile.animation_time}",
      this._enableCustomAnimationTime,
      SectionParam.COLLAPSED,
    );
    this._rotationOffsetSlider = presetManager.createSliderSection(
      "wiredfurni.params.projectile.rotation_offset",
      "offset",
      SliderSection.CONVERTER_ECHO,
      0,
      7,
      1,
      false,
      SectionParam.COLLAPSED,
    );
    let subVariableParams = [
      new SubVariableParam(0, "animation.tiles_travelled", true),
      new SubVariableParam(1, "animation.user_collisions", true),
      new SubVariableParam(2, "animation.furni_collisions", true),
      new SubVariableParam(3, "animation.position.x"),
      new SubVariableParam(4, "animation.position.y"),
      new SubVariableParam(5, "animation.position.altitude"),
      new SubVariableParam(6, "animation.is_travelling", true),
      new SubVariableParam(7, "animation.position"),
    ];
    this._internalVariables = presetManager.createSubVariableCreator(
      "wiredfurni.params.projectile.variable.",
      subVariableParams,
    );
    let projectileVariablesSection = presetManager.createSection(
      "${wiredfurni.params.projectile.projectile.variables}",
      this._internalVariables,
      SectionParam.COLLAPSED,
    );
    wiredUIBuilder.addElements(
      usageInfoSection,
      section,
      animationTrajectorySection,
      animationTimeSection,
      this._rotationOffsetSlider,
      projectileVariablesSection,
      presetManager.createSplitter(),
    );
  }
  onEditStart(triggerable) {
    let animationTimeVariableId = triggerable.variableIds[0];
    let distanceVariableId = triggerable.variableIds[1];
    let boolean = triggerable.getBoolean(0);
    let int = triggerable.getInt(1);
    let customAnimationTimeEnabled = triggerable.getBoolean(2);
    let animationTimeOption = triggerable.getInt(3);
    let animationTimeNumberValue = triggerable.getInt(4);
    let animationTimeTarget = triggerable.getInt(5);
    let distanceXSelected = triggerable.getBoolean(6);
    let distanceYSelected = triggerable.getBoolean(7);
    let distanceZSelected = triggerable.getBoolean(8);
    let increaseSpeed = triggerable.getInt(9);
    let rotationOffset = triggerable.getInt(10);
    let internalVariablesMask = triggerable.getInt(11);
    let shooterDirectionOverride = triggerable.getBoolean(12);
    let bunnyHop = triggerable.getBoolean(13);
    let animationDistanceMode = triggerable.getInt(14);
    let distanceOption = triggerable.getInt(15);
    let distanceNumberValue = triggerable.getInt(16);
    let distanceTarget = triggerable.getInt(17);
    let trajectoryExtra = triggerable.getInt(18);
    this._newDirectionCheckbox.get(0).selected = boolean;
    this._directionalSystemDropdown.selectedId = int;
    this._enableCustomAnimationTime.get(0).selected = customAnimationTimeEnabled;
    this._animationTime.init(
      triggerable.wiredContext.roomVariablesList,
      animationTimeVariableId,
      animationTimeTarget,
      animationTimeOption,
      animationTimeNumberValue,
    );
    this._distanceOptions.get(0).selected = distanceXSelected;
    this._distanceOptions.get(1).selected = distanceYSelected;
    this._distanceOptions.get(2).selected = distanceZSelected;
    this._increaseSpeedInput.value = increaseSpeed;
    this._rotationOffsetSlider.value = rotationOffset;
    this._internalVariables.mask = internalVariablesMask;
    this._shooterDirectionOverride.get(0).selected = shooterDirectionOverride;
    this._bunnyHopCheckbox.get(0).selected = bunnyHop;
    this._animationDistanceGroup.selected = animationDistanceMode;
    this._distanceSelectionSection.init(
      triggerable.wiredContext.roomVariablesList,
      distanceVariableId,
      distanceTarget,
      distanceOption,
      distanceNumberValue,
    );
    this._trajectoryGroup.selected = trajectoryExtra === 0 ? 0 : 1;
    this._trajectoryExtraInput.value = trajectoryExtra;
    this.newDirectionStateChanged(0, boolean);
    this.onDirectionalIdSet(int);
    this.animationDistanceModeChanged(animationDistanceMode);
  }
  onEditInitialized() {
    this._animationTime.onEditInitialized();
    this._distanceSelectionSection.onEditInitialized();
  }
  readIntParamsFromForm() {
    let intParams = [];
    intParams.push(this._newDirectionCheckbox.get(0).selected ? 1 : 0);
    intParams.push(this._directionalSystemDropdown.selectedId);
    intParams.push(this._enableCustomAnimationTime.get(0).selected ? 1 : 0);
    intParams.push(this._animationTime.option);
    intParams.push(this._animationTime.numberValue);
    intParams.push(this._animationTime.target);
    intParams.push(this._distanceOptions.get(0).selected ? 1 : 0);
    intParams.push(this._distanceOptions.get(1).selected ? 1 : 0);
    intParams.push(this._distanceOptions.get(2).selected ? 1 : 0);
    intParams.push(this._increaseSpeedInput.value);
    intParams.push(this._rotationOffsetSlider.value);
    intParams.push(this._internalVariables.mask);
    intParams.push(this._shooterDirectionOverride.get(0).selected ? 1 : 0);
    intParams.push(this._bunnyHopCheckbox.get(0).selected ? 1 : 0);
    intParams.push(this._animationDistanceGroup.selected);
    intParams.push(this._distanceSelectionSection.option);
    intParams.push(this._distanceSelectionSection.numberValue);
    intParams.push(this._distanceSelectionSection.target);
    intParams.push(this._trajectoryGroup.selected === 1 ? this._trajectoryExtraInput.value : 0);
    return intParams;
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
  furniSelectionTitle(selectionIndex) {
    return "wiredfurni.params.sources.furni.title.projectile";
  }
  userSelectionTitle(selectionIndex) {
    return "wiredfurni.params.sources.users.title.shooter";
  }
  mergedSelectionTitle(selectionIndex) {
    return selectionIndex === 0
      ? "wiredfurni.params.sources.merged.title.variable_time_per_tile"
      : "wiredfurni.params.sources.merged.title.variable_animation_distance";
  }
  isInputSourceDisabled(selectionIndex, sourceType) {
    return sourceType === WiredInputSourcePicker.MERGED_SOURCE
      ? selectionIndex === 0
        ? !this._enableCustomAnimationTime.get(0).selected
        : this._animationDistanceGroup.selected === 0
      : sourceType === WiredInputSourcePicker.USER_SOURCE
        ? !this._shooterDirectionOverride.get(0).selected || !this._newDirectionCheckbox.get(0).selected
        : false;
  }
  mergedSelections() {
    return [
      [1, 0],
      [2, 2],
    ];
  }
  setMergedType(selectionIndex, mergedType) {
    if (selectionIndex === 0) {
      this._animationTime.target = mergedType;
      return;
    }
    this._distanceSelectionSection.target = mergedType;
  }
  getMergedType(selectionIndex) {
    return selectionIndex === 0 ? this._animationTime.target : this._distanceSelectionSection.target;
  }
  getCustomSourcesForMergedType(selectionIndex) {
    return [VariableExtraSourceTypes.GLOBAL_SOURCE, VariableExtraSourceTypes.CONTEXT_SOURCE];
  }
  hasCustomTypePicker(selectionIndex) {
    return true;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
};
