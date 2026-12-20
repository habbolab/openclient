var ContextMenuRestrictionsPreset = class extends WiredUIPreset {
  static {
    __name(this, "ContextMenuRestrictionsPreset");
  }
  _floor;
  _r16104ecc524eb8;
  _users;
  _pets;
  _ra84bad8a143026;
  _ref64887f733bd2;
  _r292c2d4c978e93;
  _r9012b7ce6a7577;
  _rfc1a72d67a62ed;
  _content;
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
    this._floor = presetManager.createCheckboxOption(
      new CheckboxOptionParam("${wiredfurni.context_menu.restrictions.floor}"),
    );
    this._r16104ecc524eb8 = presetManager.createCheckboxOption(
      new CheckboxOptionParam("${wiredfurni.context_menu.restrictions.wall}"),
      true,
    );
    this._ref64887f733bd2 = presetManager.createDropdown(
      new DropdownParam("", [
        new ExpandableDropdownOption(0, "${wiredfurni.context_menu.restrictions.user.everyone}"),
        new ExpandableDropdownOption(1, "${wiredfurni.context_menu.restrictions.user.team}"),
        new ExpandableDropdownOption(4, "${wiredfurni.context_menu.restrictions.user.other_teams}"),
        new ExpandableDropdownOption(2, "${wiredfurni.context_menu.restrictions.user.others}"),
        new ExpandableDropdownOption(3, "${wiredfurni.context_menu.restrictions.user.me}"),
      ]),
    );
    this._r292c2d4c978e93 = presetManager.createDropdown(
      new DropdownParam("", [
        new ExpandableDropdownOption(0, "${wiredfurni.context_menu.restrictions.pet.all}"),
        new ExpandableDropdownOption(1, "${wiredfurni.context_menu.restrictions.pet.mine}"),
        new ExpandableDropdownOption(2, "${wiredfurni.context_menu.restrictions.pet.others}"),
      ]),
    );
    this._users = presetManager.createCheckboxOption(
      new CheckboxOptionParam("${wiredfurni.context_menu.restrictions.user}", 0, this._ref64887f733bd2),
    );
    this._pets = presetManager.createCheckboxOption(
      new CheckboxOptionParam("${wiredfurni.context_menu.restrictions.pet}", 1, this._r292c2d4c978e93),
    );
    this._ra84bad8a143026 = presetManager.createCheckboxOption(
      new CheckboxOptionParam("${wiredfurni.context_menu.restrictions.bot}", 2),
      true,
    );
    this._r9012b7ce6a7577 = presetManager.createSection(
      "${wiredfurni.context_menu.restrictions.furni}",
      presetManager.createSimpleListView(true, [this._floor, this._r16104ecc524eb8]),
    );
    this._rfc1a72d67a62ed = presetManager.createSection(
      "${wiredfurni.context_menu.restrictions.users}",
      presetManager.createSimpleListView(true, [this._users, this._pets, this._ra84bad8a143026]),
    );
    this._content = presetManager.createSimpleListView(true, [this._r9012b7ce6a7577, this._rfc1a72d67a62ed]);
  }
  initialize(event) {
    this._floor.selected = event.getInt(43) !== 0;
    this._r16104ecc524eb8.selected = event.getInt(44) !== 0;
    this._users.selected = event.getInt(45) !== 0;
    this._pets.selected = event.getInt(46) !== 0;
    this._ra84bad8a143026.selected = event.getInt(47) !== 0;
    this._ref64887f733bd2.selectedId = event.getInt(48);
    this._r292c2d4c978e93.selectedId = event.getInt(49);
    this._r436230a0e20dc1(event.getInt(0) === 1);
  }
  _r436230a0e20dc1(showUsers) {
    this._r9012b7ce6a7577.visible = !showUsers;
    this._rfc1a72d67a62ed.visible = showUsers;
    this._content.resize();
  }
  get intParams() {
    return [
      this._floor.selected ? 1 : 0,
      this._r16104ecc524eb8.selected ? 1 : 0,
      this._users.selected ? 1 : 0,
      this._pets.selected ? 1 : 0,
      this._ra84bad8a143026.selected ? 1 : 0,
      this._ref64887f733bd2.selectedId,
      this._r292c2d4c978e93.selectedId,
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
      this._r16104ecc524eb8 = null;
      this._users = null;
      this._pets = null;
      this._ra84bad8a143026 = null;
      this._ref64887f733bd2 = null;
      this._r292c2d4c978e93 = null;
      this._r9012b7ce6a7577 = null;
      this._rfc1a72d67a62ed = null;
      this._content = null;
    }
  }
};
