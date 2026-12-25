var ContextMenuRestrictionsPreset = class extends WiredUIPreset {
  static {
    __name(this, "ContextMenuRestrictionsPreset");
  }
  _floor;
  _wall;
  _users;
  _pets;
  _bots;
  _userTargetDropdown;
  _petTargetDropdown;
  _furniSection;
  _usersSection;
  _content;
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
    this._floor = presetManager.createCheckboxOption(
      new CheckboxOptionParam("${wiredfurni.context_menu.restrictions.floor}"),
    );
    this._wall = presetManager.createCheckboxOption(
      new CheckboxOptionParam("${wiredfurni.context_menu.restrictions.wall}"),
      true,
    );
    this._userTargetDropdown = presetManager.createDropdown(
      new DropdownParam("", [
        new ExpandableDropdownOption(0, "${wiredfurni.context_menu.restrictions.user.everyone}"),
        new ExpandableDropdownOption(1, "${wiredfurni.context_menu.restrictions.user.team}"),
        new ExpandableDropdownOption(4, "${wiredfurni.context_menu.restrictions.user.other_teams}"),
        new ExpandableDropdownOption(2, "${wiredfurni.context_menu.restrictions.user.others}"),
        new ExpandableDropdownOption(3, "${wiredfurni.context_menu.restrictions.user.me}"),
      ]),
    );
    this._petTargetDropdown = presetManager.createDropdown(
      new DropdownParam("", [
        new ExpandableDropdownOption(0, "${wiredfurni.context_menu.restrictions.pet.all}"),
        new ExpandableDropdownOption(1, "${wiredfurni.context_menu.restrictions.pet.mine}"),
        new ExpandableDropdownOption(2, "${wiredfurni.context_menu.restrictions.pet.others}"),
      ]),
    );
    this._users = presetManager.createCheckboxOption(
      new CheckboxOptionParam("${wiredfurni.context_menu.restrictions.user}", 0, this._userTargetDropdown),
    );
    this._pets = presetManager.createCheckboxOption(
      new CheckboxOptionParam("${wiredfurni.context_menu.restrictions.pet}", 1, this._petTargetDropdown),
    );
    this._bots = presetManager.createCheckboxOption(
      new CheckboxOptionParam("${wiredfurni.context_menu.restrictions.bot}", 2),
      true,
    );
    this._furniSection = presetManager.createSection(
      "${wiredfurni.context_menu.restrictions.furni}",
      presetManager.createSimpleListView(true, [this._floor, this._wall]),
    );
    this._usersSection = presetManager.createSection(
      "${wiredfurni.context_menu.restrictions.users}",
      presetManager.createSimpleListView(true, [this._users, this._pets, this._bots]),
    );
    this._content = presetManager.createSimpleListView(true, [this._furniSection, this._usersSection]);
  }
  initialize(event) {
    this._floor.selected = event.getInt(43) !== 0;
    this._wall.selected = event.getInt(44) !== 0;
    this._users.selected = event.getInt(45) !== 0;
    this._pets.selected = event.getInt(46) !== 0;
    this._bots.selected = event.getInt(47) !== 0;
    this._userTargetDropdown.selectedId = event.getInt(48);
    this._petTargetDropdown.selectedId = event.getInt(49);
    this.updateSectionVisibility(event.getInt(0) === 1);
  }
  updateSectionVisibility(showUsers) {
    this._furniSection.visible = !showUsers;
    this._usersSection.visible = showUsers;
    this._content.resize();
  }
  get intParams() {
    return [
      this._floor.selected ? 1 : 0,
      this._wall.selected ? 1 : 0,
      this._users.selected ? 1 : 0,
      this._pets.selected ? 1 : 0,
      this._bots.selected ? 1 : 0,
      this._userTargetDropdown.selectedId,
      this._petTargetDropdown.selectedId,
    ];
  }
  get window() {
    return this._content.window;
  }
  get childPresets() {
    return [this._content];
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._content.resizeToWidth(width);
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._floor = null;
      this._wall = null;
      this._users = null;
      this._pets = null;
      this._bots = null;
      this._userTargetDropdown = null;
      this._petTargetDropdown = null;
      this._furniSection = null;
      this._usersSection = null;
      this._content = null;
    }
  }
};
