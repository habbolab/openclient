var WiredUIConfigurationUI = class WiredUIConfigurationUI extends AbstractUbuntuWiredUI {
  constructor(t, r, a) {
    super(t.roomEvents, r);
    this._controller = t;
    let s = a === WiredUIConfiguration._r8df93306724445;
    let o = a === WiredUIConfiguration._r83a50c55337c8a;
    this._editor = s ? r._raf25bfdb91bb35() : o ? r._re3b775dd25837c() : r._r572ba9af070afc();
    let d = [];
    if (s) {
      let l = r.createSection("", this._editor);
      l.headerVisible = false;
      d.push(l);
    } else {
      let l = new TextParam(TextParam.MODE_MULTILINE);
      l.textColor = r.wiredStyle.softTextColor;
      this._suggestionCount = r.createTextInput(new TextInputParam("", 64, null, -1, "a-zA-Z_0-9 "));
      this._suggestionCount.addListener((_) => {
        let u = _.replaceAll(" ", "_").toLowerCase();
        if (_ !== u) {
          this._suggestionCount.text = u;
        }
      });
      let b = r.createSection(
        "${wired.ui.window_id}",
        r.createSimpleListView(true, [r.createText("${wired.ui.window_id.description}", l), this._suggestionCount]),
        SectionParam.COLLAPSED,
      );
      d.push(
        r.createSection(
          "${wired.ui.editor.title}",
          r.createSimpleListView(true, [
            r.createText(o ? "${wired.ui.keyboard.editor.description}" : "${wired.ui.editor.description}", l),
            this._editor,
          ]),
        ),
        b,
      );
    }
    d.push(this.footerPreset);
    let c = s ? 580 : o ? 460 : 400;
    let f = null;
    if (o || s) {
      let l = this.roomEvents.windowManager.getDesktop(1);
      f = new ListScrollParams(false, 0, Math.max(160, l.height - 80), s, true);
      c = Math.min(c, l.width - 24);
    }
    this.framePreset = r.createFramePreset(d, this.onCloseClicked, null, -1, false, false, f);
    this.framePreset.resizeToWidth(c);
    this.framePreset.title = "${wired.ui.configuration.title." + a + "}";
  }
  static {
    __name(this, "WiredUIConfigurationUI");
  }
  static _r53c2880b288b55 = null;
  _editor;
  _suggestionCount = null;
  show(t) {
    this._editor.show(t);
    if (this._suggestionCount) {
      this._suggestionCount.text = t.uniqueGroupOverrideId;
    }
    this._ra8c01ae4cfbf61();
    this.showFrame();
    if (WiredUIConfigurationUI._r53c2880b288b55) {
      this.window.position = WiredUIConfigurationUI._r53c2880b288b55;
    }
  }
  _ra319a1625a25c6(t) {
    let r = this._editor._ra319a1625a25c6();
    r.furniId = t;
    r.uniqueGroupOverrideId = this._suggestionCount?.text ?? "";
    return r;
  }
  onSaveClicked = __name(() => this._controller._r478dc4290f7fa6(), "onSaveClicked");
  _ra8c01ae4cfbf61() {
    let t = this.roomEvents.wiredMenu.hasWritePermission;
    this.footerPreset.saveButtonDisabled = !t;
    this._editor.editable = t;
    if (this._suggestionCount) {
      WindowUtils.disableSection(this._suggestionCount.window, !t);
    }
  }
  hide() {
    this._editor._r127b7a1179c91c(false);
    if (this.isShowing()) {
      WiredUIConfigurationUI._r53c2880b288b55 = this.window.position;
    }
    super.hide();
  }
  get isRememberLocation() {
    return true;
  }
  get isBoundToParentRect() {
    return true;
  }
};
