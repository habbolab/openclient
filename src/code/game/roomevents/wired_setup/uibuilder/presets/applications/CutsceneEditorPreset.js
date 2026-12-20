var CutsceneEditorPreset = class CutsceneEditorPreset extends AbstractWiredUIEditorPreset {
  static {
    __name(this, "CutsceneEditorPreset");
  }
  static _rb3bc210b9e63e3 = 20;
  _content;
  _rc5eb5c6f6a6f43;
  _title;
  _rows = [];
  _r9ae7b73cff2da1;
  _data;
  _count = 1;
  _editable = true;
  setupPreset() {
    let presetManager = this._presetManager;
    this._rc5eb5c6f6a6f43 = presetManager.createTextInput(new TextInputParam("", 40, "question1", -1, "a-zA-Z_0-9 "));
    this._title = presetManager.createTextInput(new TextInputParam("", 80, "${wired.ui.cutscene.default_title}"));
    this._rc5eb5c6f6a6f43.addListener((s) => {
      let o = s.replaceAll(" ", "_").toLowerCase();
      if (s !== o) {
        this._rc5eb5c6f6a6f43.text = o;
      }
    });
    let textParam = new TextParam(TextParam.MODE_STRETCH, true);
    let textParam2 = new TextParam(TextParam.MODE_MULTILINE);
    textParam2.textColor = this._presetWiredStyle.softTextColor;
    let a = [
      presetManager.createText("${wired.ui.cutscene.identifier}", textParam),
      this._rc5eb5c6f6a6f43,
      presetManager.createText("${wired.ui.cutscene.identifier.description}", textParam2),
      presetManager.createSpacer(4),
      presetManager.createText("${wired.ui.title}", textParam),
      this._title,
      presetManager.createSpacer(4),
      presetManager.createText("${wired.ui.cutscene.options}", textParam),
    ];
    for (let i = 0; i < CutsceneEditorPreset._rb3bc210b9e63e3; i++) {
      let o = presetManager._r84d3b6347e8da2(i, () => this._rc93fcef51df33e(i));
      this._rows.push(o);
      a.push(o);
      o.visible = i === 0;
    }
    this._r9ae7b73cff2da1 = presetManager.createButton("${wired.ui.cutscene.add_option}", () =>
      this.iconDisplayString(),
    );
    a.push(this._r9ae7b73cff2da1);
    this._content = presetManager.createSimpleListView(true, a);
  }
  show(e) {
    this._data = e.clone();
    this._rc5eb5c6f6a6f43.text = e.uiId;
    this._title.text = e.title;
    this._count = Math.max(1, Math.min(CutsceneEditorPreset._rb3bc210b9e63e3, e.options.length));
    this._rows.forEach((t, r) => t.initialize(e.options[r] ?? new WiredUIOption()));
    this._r232e852804ab17();
  }
  iconDisplayString() {
    if (!(!this._editable || this._count >= this._rows.length)) {
      this._rows[this._count++].initialize(new WiredUIOption());
      this._r232e852804ab17();
    }
  }
  _rc93fcef51df33e(e) {
    if (!(!this._editable || this._count <= 1)) {
      for (let i = e; i < this._count - 1; i++) this._rows[i].initialize(this._rows[i + 1]._ra319a1625a25c6());
      this._rows[--this._count].initialize(new WiredUIOption());
      this._r232e852804ab17();
    }
  }
  _r232e852804ab17() {
    this._rows.forEach((e, t) => {
      e.visible = t < this._count;
      e._r70f14ec26f52a7 = this._editable && this._count > 1;
    });
    this._r9ae7b73cff2da1.visible = this._count < this._rows.length;
  }
  _ra319a1625a25c6() {
    let e = this._data.clone();
    e.uiId = this._rc5eb5c6f6a6f43.text;
    e.title = this._title.text;
    e.options = this._rows.slice(0, this._count).map((t) => t._ra319a1625a25c6());
    return e;
  }
  set editable(editable) {
    this._editable = editable;
    this._content.disabled = !editable;
    this._r232e852804ab17();
  }
  get window() {
    return this._content.window;
  }
  get childPresets() {
    return [this._content];
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._content.resizeToWidth(e);
  }
};
