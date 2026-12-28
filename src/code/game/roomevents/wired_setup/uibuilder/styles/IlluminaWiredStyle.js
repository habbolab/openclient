var IlluminaWiredStyle = class IlluminaWiredStyle extends WiredStyle {
  constructor(roomEvents, name = IlluminaWiredStyle.NAME) {
    super(roomEvents);
    this._name = name;
    this._palette = IlluminaWiredStyle.palette(name);
    this._dark = this._palette?.dark ?? false;
  }
  static {
    __name(this, "IlluminaWiredStyle");
  }
  static NAME = "illumina";
  static NAME_MIDNIGHT = "midnight illumina";
  static NAME_HOLIDAYS = "holidays illumina";
  static PALETTES = [
    {
      name: "dark illumina",
      style: 200,
      dark: true,
      prefix: "wired_styles_dark_illumina_",
      body: 3289650,
      base: 1842204,
      split: 4278716424,
      soft: 13158600,
      title: 11974326,
      ink: 15921906,
      field: 2368548,
      arrow: 13553358,
      muted: 12500670,
      line: 4283453520,
      inactive: 3158064,
      over: 4282466625,
      shadow: 4279571733,
      choice: 4279653723,
      glow: 4284008138,
      stripe: 4281150765,
      alternate: 4280558628,
      nodeText: 15921906,
    },
    {
      name: IlluminaWiredStyle.NAME_MIDNIGHT,
      style: 210,
      dark: true,
      prefix: "wired_styles_midnight_illumina_",
      body: 2241609,
      base: 1188146,
      split: 4278784541,
      soft: 13029082,
      title: 10792119,
      ink: 15791871,
      field: 1451319,
      arrow: 13292252,
      muted: 12239565,
      line: 4282930533,
      inactive: 3164256,
      over: 4281681239,
      shadow: 4279114023,
      choice: 4279722611,
      glow: 4284668382,
      stripe: 4280168259,
      alternate: 4279641399,
      nodeText: 15791871,
    },
    {
      name: "twilight illumina",
      style: 220,
      dark: true,
      prefix: "wired_styles_twilight_illumina_",
      body: 4733023,
      base: 3220799,
      split: 4280030250,
      soft: 14340062,
      title: 12037309,
      ink: 16774655,
      field: 3155009,
      arrow: 14406110,
      muted: 13353424,
      line: 4284503149,
      inactive: 6310779,
      over: 4283713126,
      shadow: 4280490546,
      choice: 4285944469,
      glow: 4292325375,
      stripe: 4282397269,
      alternate: 4281345089,
      nodeText: 16774655,
    },
    {
      name: "forest illumina",
      style: 230,
      dark: true,
      prefix: "wired_styles_forest_illumina_",
      body: 2311225,
      base: 1256741,
      split: 4278787093,
      soft: 13031884,
      title: 10729132,
      ink: 15794162,
      field: 1256999,
      arrow: 13294543,
      muted: 12176319,
      line: 4282801750,
      inactive: 3365705,
      over: 4281618759,
      shadow: 4278985244,
      choice: 4280445779,
      glow: 4287292849,
      stripe: 4280171827,
      alternate: 4279447079,
      nodeText: 15794162,
    },
    {
      name: "rose illumina",
      style: 240,
      dark: false,
      prefix: "wired_styles_rose_illumina_",
      body: 16772596,
      base: 16572139,
      split: 4291336363,
      soft: 5260875,
      title: 5852242,
      ink: 2301216,
      field: 16776702,
      arrow: 10843785,
      muted: 7693677,
      line: 4294896370,
      inactive: 16775932,
      over: 4294898423,
      shadow: 4294896370,
      choice: 4294490322,
      glow: 4291195286,
      stripe: 4294898423,
      alternate: 4294966012,
      nodeText: 3156012,
    },
    {
      name: "frost illumina",
      style: 180,
      dark: false,
      prefix: "wired_styles_frost_illumina_",
      body: 15727103,
      base: 14675447,
      split: 4288132035,
      soft: 4279122,
      title: 4543068,
      ink: 1646887,
      field: 16777215,
      arrow: 7638945,
      muted: 6319479,
      line: 4293720061,
      inactive: 16514558,
      over: 4294244860,
      shadow: 4293720061,
      choice: 4290110455,
      glow: 4283867075,
      stripe: 4294244860,
      alternate: 4294704638,
      nodeText: 2437177,
    },
    {
      name: "crimson illumina",
      style: 190,
      dark: true,
      prefix: "wired_styles_crimson_illumina_",
      body: 7349036,
      base: 4658203,
      split: 4280879631,
      soft: 14862533,
      title: 12493987,
      ink: 16773868,
      field: 3740699,
      arrow: 14535880,
      muted: 13548216,
      line: 4284958539,
      inactive: 9975105,
      over: 4285216060,
      shadow: 4281077267,
      choice: 4290060854,
      glow: 4294940554,
      stripe: 4284358183,
      alternate: 4281930779,
      nodeText: 16773868,
    },
  ];
  static KEY_NAMES = [IlluminaWiredStyle.NAME, ...IlluminaWiredStyle.PALETTES.map((palette) => palette.name)];
  static palette(name) {
    let key = name === IlluminaWiredStyle.NAME_HOLIDAYS ? IlluminaWiredStyle.NAME_MIDNIGHT : name;
    return IlluminaWiredStyle.PALETTES.find((palette) => palette.name === key);
  }
  _styleTemplate;
  _palette;
  _dark;
  get styleTemplate() {
    return (this._styleTemplate ??= this._roomEvents.getXmlWindow(
      "wired_style_" + (this._palette?.name ?? this._name).replace(" ", "_"),
    ));
  }
  get radioButtonSpacing() {
    return 3;
  }
  get checkboxSpacing() {
    return 3;
  }
  get checkboxYOffset() {
    return 2;
  }
  get namedInputOffset() {
    return 2;
  }
  get namedDropdownOffset() {
    return 2;
  }
  get radioButtonYOffset() {
    return 0;
  }
  get namedTextYOffset() {
    return 0;
  }
  get genericHorizontalSpacing() {
    return 5;
  }
  get genericVerticalSpacing() {
    return 5;
  }
  get sectionSpacing() {
    return 5;
  }
  get sectionLeftRightMargin() {
    return 5;
  }
  get headerMargin() {
    return 5;
  }
  get headerBottomMarginWithLink() {
    return 1;
  }
  get headerNameFontSize() {
    return 12;
  }
  get minimumOptionHeight() {
    return 20;
  }
  get minimumOptionSpacing() {
    return 4;
  }
  get optionExtraUnderSpacing() {
    return 3;
  }
  get optionExtraUnderLeftMargin() {
    return 25;
  }
  get LRContainerMargin() {
    return 9;
  }
  get LRContainerSpacing() {
    return 6;
  }
  get LRContainerTopBottomPadding() {
    return 4;
  }
  get inputSourceListMinHeight() {
    return 26;
  }
  get buttonRowSpacing() {
    return 12;
  }
  get menuRightOffset() {
    return 12;
  }
  get verticalSplitterColor() {
    return this._palette?.split ?? 4289374890;
  }
  get frameColor() {
    return this._palette?.body ?? 14869218;
  }
  get backgroundColor() {
    return this.frameColor;
  }
  get advancedBackgroundColor() {
    return this._palette?.base ?? 13421772;
  }
  get invalidInputBackgroundColor() {
    return this._dark ? 8795197 : 16762569;
  }
  get surroundingBorderStyleId() {
    return (this._palette?.style ?? 100) + 2;
  }
  get warningTextColor() {
    return this._dark ? 16760176 : 11820806;
  }
  get yellowTextColor() {
    return this._dark ? 15915624 : 7501076;
  }
  get softTextColor() {
    return this._palette?.soft ?? 4473924;
  }
  get redTextColor() {
    return this._dark ? 16746635 : 15544371;
  }
  createMessageEditorToolbar() {
    return this.recreateElement("message_editor_toolbar");
  }
  createMessageEditorPalette() {
    return this.recreateElement("message_editor_palette");
  }
  createMessageEditorPreview() {
    return this.recreateElement("message_editor_preview");
  }
  get name() {
    return this._name;
  }
};
