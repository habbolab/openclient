var __izr = {
  avatar: { fill: 4291285194, border: 4288983981, hover: 4292206809 },
  selected: { fill: 4290566354, border: 4283201911, hover: 4291552734 },
  create: { fill: 4292207838, border: 4287738537, hover: 4292931304 },
  empty: { fill: 4292599508, border: 4291678920, hover: 4292599508 },
};
var _icdd557bdd56f91 = class _icdd557bdd56f91 {
  constructor(toolbar) {
    this._toolbar = toolbar;
    this._communication = toolbar.communicationManager;
    this._messages = [
      new _i5e384201aa1493(this._r9496bb8e6b2ffe),
      new CheckUserNameResultMessageEvent(this._r258a493e27d8e3),
      new _i038c70d438bf9e(this._r5998b833c6ae06),
      new _i54b9df0c250b9e(this._rcd23895eef7eb2),
      new HotLooksMessageEvent(this._r997e2c680c40ab),
    ];
    for (let t of this._messages) this._communication.addHabboConnectionMessageEvent(t);
  }
  static {
    __name(this, "_icdd557bdd56f91");
  }
  static _rbd2c777ec3e6a2 = 2;
  static _r04ecc15721b1a5 = 15e3;
  _communication;
  _messages;
  _window = null;
  _r36c58a4587ee5b = null;
  _r0bb3e15d13ecb5 = null;
  _nameField = null;
  _r9fd0fe63e5d199 = null;
  _r4e01ab085955c2 = null;
  _r6db13f500f7142 = null;
  _r98ed2c7eec4d5d = false;
  _r58ef0bb382bcd8 = null;
  _rf542f1b23578bd = null;
  _r635031fb29f99b = null;
  _r99ed721479a03f = null;
  _r5ef269e3b14594 = new Map();
  _rd78dc33ab96493 = false;
  _lastGroupListRequestId = 0;
  _purchasePending = null;
  _rfb8da5675ebf36 = "";
  open() {
    if (this._window != null) {
      this._window.activate();
      return;
    }
    let e = this.build("avatar_switcher_xml");
    if (e != null) {
      this._window = e;
      this._rd78dc33ab96493 = this._toolbar.getBoolean("classic.avatar.creation.fullscreen.enabled");
      this._r36c58a4587ee5b = e.findChildByName("avatar_grid");
      this._r0bb3e15d13ecb5 = e.findChildByName("look_grid");
      this._nameField = e.findChildByName("avatar_name");
      this._nameField.addEventListener(WindowEvent.WINDOW_EVENT_CHANGE, () => {
        if (this.finish("checkName")) {
          this.setStatus("");
        }
        this._r301d1257fb4f8f();
      });
      this._red9b6f3b03b0c1(e.findChildByName("avatar_scrollbar"));
      this._red9b6f3b03b0c1(e.findChildByName("look_scrollbar"));
      e.procedure = this.onWindowEvent;
      this.setCaption("look_label", this.text("login.create_avatar.choose_looks.title", "Choose a starter look."));
      this.setCaption("name_label", this.text("login.create_avatar.choose_name.title", "Name your Habbo."));
      this.setCaption("privacy_label", this.text("login.create_avatar.public_profile", "Make my profile public"));
      this.setCaption("cancel_creation", this.text("generic.cancel", "Cancel"));
      this.setCaption("confirm_creation", this.text("login.select_avatar.create_avatar", "Create avatar"));
      this._rbe55225b4f4808(false);
      this._r2a7b206da0a689();
      e.center();
      e.activate();
    }
  }
  dispose() {
    this.close();
    this._r5ef269e3b14594.clear();
    for (let e of this._messages) this._communication.removeHabboConnectionMessageEvent(e);
  }
  close() {
    this.clearPending();
    this._r9948c541c33c7a();
    this._window?.dispose();
    this._window = null;
    this._r36c58a4587ee5b = null;
    this._r0bb3e15d13ecb5 = null;
    this._nameField = null;
    this._r4e01ab085955c2 = null;
    this._r6db13f500f7142 = null;
    this._r58ef0bb382bcd8 = null;
  }
  build(e) {
    let assetByName = this._toolbar.assets.getAssetByName(e);
    return assetByName instanceof XmlAsset && assetByName.content instanceof xmlFactory
      ? this._toolbar.windowManager.buildFromXML(assetByName.content)
      : null;
  }
  text(e, t) {
    return this._toolbar.localization?.getLocalization(e, t) ?? t;
  }
  setCaption(e, t) {
    let childByName = this._window?.findChildByName(e);
    if (childByName != null) {
      childByName.caption = t;
    }
  }
  _red9b6f3b03b0c1(e) {
    if (e == null) return;
    let sliderTrack = e.findChildByName("slider_track");
    let sliderBar = sliderTrack?.findChildByName("slider_bar");
    if (sliderTrack != null) {
      sliderTrack.color = 4292667361;
    }
    if (sliderBar != null) {
      sliderBar.color = 4290248696;
    }
    let a = __name(() => {
      e.visible = !e.testStateFlag(WindowState.WINDOW_STATE_DISABLED);
    }, "_icd8a08beaeefc6");
    e.addEventListener(WindowEvent.WINDOW_EVENT_ENABLED, a);
    e.addEventListener(WindowEvent.WINDOW_EVENT_DISABLED, a);
    a();
  }
  setStatus(e, t = false) {
    if (this._r635031fb29f99b != null) {
      this._r537ea07b8df711(e, this._r0d6801f733eba6(this._r7104ae572608cb), t);
      return;
    }
    let status = this._window?.findChildByName("status");
    if (status != null) {
      status.textColor = t ? 11225158 : 0;
      status.caption = e;
      status.visible = e !== "";
      this._rf580ab681f3f67();
    }
  }
  _rf580ab681f3f67() {
    let window = this._window;
    let content = window?.content;
    let childByName = window?.findChildByName(this._r98ed2c7eec4d5d ? "avatar_creation" : "avatar_selection");
    let status = window?.findChildByName("status");
    if (window == null || content == null || childByName == null || status == null) return;
    status.y = childByName.bottom + 6;
    let s = status.visible ? status.bottom : childByName.bottom;
    window.height += s + 10 - content.height;
  }
  get errorMessage() {
    return this.text("generic.error", "Something went wrong.");
  }
  _rbe55225b4f4808(e) {
    if (!e) {
      this._r9948c541c33c7a();
    }
    this._r98ed2c7eec4d5d = e;
    let window = this._window;
    if (window != null) {
      let avatarCreation = window.findChildByName("avatar_creation");
      let avatarSelection = window.findChildByName("avatar_selection");
      if (avatarCreation != null) {
        avatarCreation.visible = e;
      }
      if (avatarSelection != null) {
        avatarSelection.visible = !e;
      }
      window.caption = e
        ? this.text("login.create_avatar.title", "Create your Habbo avatar")
        : this.text("login.select_avatar.title", "Select avatar");
    }
    this._rf580ab681f3f67();
  }
  _r3d549a0ec2ba3c(e, t, r = false) {
    let tileBackground = e?.findChildByName("tile_background");
    let tileOutline = e?.findChildByName("tile_outline");
    if (tileBackground == null || tileOutline == null) return;
    let o = __izr[t];
    tileBackground.color = r ? o.hover : o.fill;
    tileOutline.color = o.border;
    let d = t === "selected" ? 2 : 1;
    if (tileBackground.x !== d) {
      tileBackground.rectangle = new FlashRectangle(d, d, tileOutline.width - 2 * d, tileOutline.height - 2 * d);
    }
  }
  _rc855f5156b4e30(e, t, r, a, s, o = false) {
    let d = this.build("avatar_switcher_tile_xml");
    if (d == null) return;
    let tileOutline = d.findChildByName("tile_outline");
    let avatarLabel = d.findChildByName("avatar_label");
    if (tileOutline != null && e === this._r0bb3e15d13ecb5) {
      d.height = tileOutline.height;
    }
    if (tileOutline != null && o) {
      let u = Math.max(1, Math.floor((e.width + e.spacing) / (d.width + e.spacing)));
      let p = Math.floor(e.numGridItems / u) * u;
      if (!e.getGridItemAt(p)?.findChildByName("avatar_label")?.visible) {
        d.height = tileOutline.height;
      }
    }
    if (avatarLabel != null && r !== "") {
      let u = avatarLabel.defaultTextFormat.clone();
      u.align = TextFormatAlign.CENTER;
      avatarLabel.defaultTextFormat = u;
      avatarLabel.bold = a === "selected";
      avatarLabel.caption = r;
      avatarLabel.visible = true;
    }
    let plus = d.findChildByName("plus");
    if (plus != null) {
      plus.visible = a === "create";
    }
    let figure = d.findChildByName("figure");
    let widget = figure?.widget;
    if (t !== "" && figure != null && widget != null) {
      widget.figure = t;
      figure.visible = true;
    }
    this._r3d549a0ec2ba3c(d, a);
    if (s != null) {
      let u = __name((p) => {
        this._r3d549a0ec2ba3c(d, this._r6db13f500f7142 === d ? "selected" : a, p);
      }, "_ida881543a269bc");
      d.setMouseCursorForState(WindowState.WINDOW_STATE_HOVERING, MouseCursorType.ARROW_LINK);
      d.addEventListener(WindowMouseEvent.OVER, () => u(true));
      d.addEventListener(WindowMouseEvent.OUT, () => u(false));
      d.addEventListener(WindowMouseEvent.CLICK, (p) => {
        if (p instanceof WindowEvent && p.type === WindowMouseEvent.CLICK && this._purchasePending == null) {
          s(d);
        }
      });
    } else d.disable();
    e.addGridItem(d);
  }
  _r51c165b7d47261(e, t, r) {
    let a = this._r36c58a4587ee5b;
    if (a == null) return;
    a.destroyGridItems();
    for (let b of e) {
      let _ = b.name === this._toolbar.sessionDataManager?.userName;
      this._rc855f5156b4e30(a, b.figure, b.name, _ ? "selected" : "avatar", () =>
        _ ? this.close() : this._rcb7540d525651c(b.id),
      );
    }
    if (t > 0) {
      this._rc855f5156b4e30(a, "", this.text("login.select_avatar.create_avatar", "Create avatar"), "create", () =>
        this._rf6eb32c6d16898(),
      );
    }
    let s = a.getGridItemAt(0);
    let o = s == null ? 0 : Math.floor((a.width + a.spacing) / (s.width + a.spacing));
    let d = e.length + r + t <= o * _icdd557bdd56f91._rbd2c777ec3e6a2;
    let c = r + Math.max(0, t - 1);
    for (let i = 0; i < c; i++) this._rc855f5156b4e30(a, "", "", "empty", void 0, d);
    let f = Math.min(a.numRows, _icdd557bdd56f91._rbd2c777ec3e6a2) - 1;
    let l = a.getGridItemAt(f * a.numColumns);
    if (l != null) {
      let _ = l.findChildByName("avatar_label")?.visible ? l.height : l.findChildByName("tile_outline")?.height;
      a.height = l.y + (_ ?? l.height);
      let avatarScrollbar = this._window?.findChildByName("avatar_scrollbar");
      let avatarSelection = this._window?.findChildByName("avatar_selection");
      if (avatarScrollbar != null) {
        avatarScrollbar.height = a.height;
      }
      if (avatarSelection != null) {
        avatarSelection.height = a.bottom;
      }
      this._rf580ab681f3f67();
    }
  }
  _r2a7b206da0a689(e = "") {
    this._rfb8da5675ebf36 = e;
    this.request("list", () => new _i13a16cf3c55209());
  }
  _rf6eb32c6d16898() {
    if (this._rd78dc33ab96493) {
      let displayObjectContainer_ = this._toolbar.context.displayObjectContainer_;
      let avatarRenderManager_ = this._toolbar.avatarRenderManager_;
      if (displayObjectContainer_ == null || !avatarRenderManager_?.isReady) {
        this.setStatus(this.errorMessage);
        return;
      }
      let onBoardingHcFlow = new OnBoardingHcFlow(
        avatarRenderManager_,
        this._toolbar.localization,
        this._communication,
      );
      this._r635031fb29f99b = onBoardingHcFlow;
      this._rf542f1b23578bd = this._toolbar.windowManager._r2774b5da9faaf7();
      try {
        displayObjectContainer_.addChild(onBoardingHcFlow);
        onBoardingHcFlow.init([], {
          nameChanged: __name(() => this._r301d1257fb4f8f(), "nameChanged"),
          cancel: __name(() => this._r94c79ca4359f4d(), "cancel"),
          submit: __name((figure, gender, d) => {
            if (this._purchasePending == null) {
              this._r99ed721479a03f = { figure, gender, _re35bed05050ac3: d };
              this._rc6c8600737be4b();
            }
          }, "submit"),
        });
      } catch (error) {
        throw (this._r9948c541c33c7a(), error);
      }
      if (this._window != null) {
        this._window.visible = false;
      }
    }
    this._rbe55225b4f4808(true);
    this._r0bb3e15d13ecb5?.destroyGridItems();
    this._r4e01ab085955c2 = null;
    this._r6db13f500f7142 = null;
    if (this._nameField != null) {
      this._nameField.editable = true;
      this._nameField.text = "";
    }
    this._r301d1257fb4f8f();
    this._window?.findChildByName("profile_visible")?.unselect();
    if (this._r9fd0fe63e5d199 != null) {
      this._r3a01b85e9bffce(this._r9fd0fe63e5d199);
    } else {
      this.request("looks", () => new GetHotLooksMessageComposer(20));
    }
  }
  _r9948c541c33c7a() {
    try {
      this._r635031fb29f99b?.dispose();
    } finally {
      this._r635031fb29f99b = null;
      this._rf542f1b23578bd?.();
      this._rf542f1b23578bd = null;
    }
    this._r99ed721479a03f = null;
    if (this._window != null) {
      this._window.visible = true;
    }
  }
  _r94c79ca4359f4d() {
    if (!(this._purchasePending?.operation === "create" || this._purchasePending?.operation === "switch")) {
      this.clearPending();
      this._rbe55225b4f4808(false);
      this.setStatus("");
    }
  }
  get _r7104ae572608cb() {
    return this._r635031fb29f99b?._r7104ae572608cb ?? this._nameField?.text ?? "";
  }
  _r537ea07b8df711(e, t = this._r0d6801f733eba6(this._r7104ae572608cb), r = false) {
    let operation = this._purchasePending?.operation;
    let s = operation === "checkName" || operation === "create" || operation === "switch";
    let o = this._purchasePending == null && !!this._r7104ae572608cb && !t && this._r4e01ab085955c2 != null;
    this._r635031fb29f99b?._r7829ca5477a51b(t || e, !!t || r, o, s);
  }
  _r0d6801f733eba6(e) {
    if (e === "") return "";
    let integer = this._toolbar.getInteger("register.name.min_length", 3);
    let integer2 = this._toolbar.getInteger("register.name.max_length", 15);
    if (e.length < integer || e.length > integer2) {
      let d =
        e.length < integer
          ? this.text("login.create_avatar.choose_name.name_too_short", "That name is too short.")
          : this.text("login.create_avatar.choose_name.name_too_long", "That name is too long.");
      let c = `${integer}\u2013${integer2} characters.`;
      let localizationWithParams =
        this._toolbar.localization?.getLocalizationWithParams(
          "login.create_avatar.choose_name.character_count",
          c,
          "minLength",
          String(integer),
          "maxLength",
          String(integer2),
        ) ?? c;
      return d + " " + localizationWithParams;
    }
    let a = this._toolbar.propertyExists("register.allowed.characters")
      ? this._toolbar.getProperty("register.allowed.characters")
      : "_-=?!@:.,";
    let o =
      !this._toolbar.propertyExists("register.check_illegal_character") ||
      this._toolbar.getBoolean("register.check_illegal_character")
        ? 127
        : 377;
    for (let d of e)
      if (!a.includes(d) && (d.charCodeAt(0) > o || !/[\p{L}\p{Nd}]/u.test(d))) {
        let c = `Use letters, numbers or these characters: ${a}`;
        return (
          this._toolbar.localization?.getLocalizationWithParams(
            "login.create_avatar.choose_name.description",
            c,
            "allowedCharacters",
            a,
          ) ?? c
        );
      }
    return "";
  }
  _r301d1257fb4f8f(e = this._r0d6801f733eba6(this._r7104ae572608cb)) {
    if (this._r635031fb29f99b != null) {
      this._r537ea07b8df711("", e);
      return;
    }
    let avatarCreation = this._window?.findChildByName("avatar_creation");
    let nameBox = avatarCreation?.findChildByName("name_box");
    let nameError = avatarCreation?.findChildByName("name_error");
    let creationFooter = avatarCreation?.findChildByName("creation_footer");
    if (!avatarCreation || !nameBox || !nameError || !creationFooter) return;
    let o = e !== "";
    if (o !== nameError.visible) {
      nameBox.properties = [new PropertyStruct("stroke_color", o ? 4289415238 : 4288524199, PropertyStruct.HEX)];
    }
    nameError.visible = o;
    nameError.caption = e;
    if (o) {
      nameError.height = Math.ceil(nameError.textHeight) + 4;
    }
    creationFooter.y = o ? nameError.bottom : nameBox.bottom;
    let creationDetails = avatarCreation.findChildByName("creation_details");
    creationDetails.height = creationFooter.bottom;
    avatarCreation.height = creationDetails.bottom;
    let confirmCreation = creationFooter.findChildByName("confirm_creation");
    if (this._nameField?.text && !o) {
      confirmCreation?.enable();
    } else {
      confirmCreation?.disable();
    }
    this._rf580ab681f3f67();
  }
  _rc6c8600737be4b() {
    let e = this._r7104ae572608cb;
    if (!(e === "" || this._r0d6801f733eba6(e) !== "")) {
      if (this._r4e01ab085955c2 == null) {
        this.setStatus(this.text("login.create_avatar.choose_looks.title", "Choose a starter look."));
        return;
      }
      this.request("checkName", () => new CheckUserNameMessageComposer(e));
    }
  }
  _r258a493e27d8e3 = __name((e) => {
    if (!(e instanceof CheckUserNameResultMessageEvent) || this._purchasePending?.operation !== "checkName") return;
    let { name: parser, resultCode: parser2 } = e.getParser();
    if (this._r7104ae572608cb !== parser) return;
    this.finish("checkName");
    if (parser2 !== CheckUserNameResultMessageEvent.NAME_OK) {
      this.setStatus("");
      let d = this.text("login.create_avatar.choose_name.invalid_name", "That name cannot be used.");
      if (parser2 === CheckUserNameResultMessageEvent.ERROR_NAME_TOO_LONG) {
        d = this.text("login.create_avatar.choose_name.name_too_long", "That name is too long.");
      } else {
        if (
          parser2 === CheckUserNameResultMessageEvent.ERROR_NAME_TOO_SHORT ||
          parser2 === CheckUserNameResultMessageEvent.ERROR_NAME_REQUIRED
        ) {
          d = this.text("login.create_avatar.choose_name.name_too_short", "That name is too short.");
        }
      }
      this._r301d1257fb4f8f(d);
      return;
    }
    let a = this._r99ed721479a03f;
    let s = a
      ? (this._r9fd0fe63e5d199?.find((d) => d.gender.toUpperCase() === a.gender) ?? this._r4e01ab085955c2)
      : this._r4e01ab085955c2;
    if (s == null) return;
    let profileVisible = this._window?.findChildByName("profile_visible");
    if (this._nameField != null) {
      this._nameField.editable = false;
    }
    this.request("create", (d) => {
      this._r5ef269e3b14594.set(d, { name: parser, outfit: a });
      return new _ie667d930168b5d(
        parser,
        s.gender.toUpperCase(),
        s.figureString,
        "",
        a?._re35bed05050ac3 ?? profileVisible?.isSelected ?? false,
        d,
      );
    });
  }, "_r258a493e27d8e3");
  _rcb7540d525651c(e) {
    this.request("switch", (t) => new _i8c84540d6367b3(t, e));
  }
  request(e, t) {
    if (this._window == null || this._purchasePending != null) return;
    let r = ++this._lastGroupListRequestId;
    let a = setTimeout(() => this._r242e27f6e5286f(e), _icdd557bdd56f91._r04ecc15721b1a5);
    this._purchasePending = { operation: e, id: r, timeout: a };
    this.setStatus(
      e === "checkName"
        ? this.text("help.tutorial.name.wait_while_checking", "Checking name\u2026")
        : this.text("generic.loading", "Loading\u2026"),
    );
    let s = t(r);
    let o = this._communication.connection?.send(s);
    s.dispose();
    if (o !== true) {
      if (e === "create") {
        this._r5ef269e3b14594.delete(r);
      }
      this._r242e27f6e5286f(e);
    }
  }
  clearPending() {
    if (this._purchasePending != null) {
      clearTimeout(this._purchasePending.timeout);
    }
    this._purchasePending = null;
  }
  finish(e, t) {
    return this._purchasePending?.operation !== e || (t != null && t !== this._purchasePending.id)
      ? false
      : (this.clearPending(), true);
  }
  _r242e27f6e5286f(e) {
    this.clearPending();
    if (e === "create" || (e === "switch" && this._r58ef0bb382bcd8 != null)) {
      this._r58ef0bb382bcd8 = null;
      this._rbe55225b4f4808(false);
      this._r2a7b206da0a689(this.errorMessage);
    } else {
      this.setStatus(this.errorMessage);
    }
  }
  _r9496bb8e6b2ffe = __name((e) => {
    if (!(e instanceof _i5e384201aa1493) || !this.finish("list")) return;
    let parser = e.getParser();
    if (parser.avatars.length > 0) {
      this._r51c165b7d47261(parser.avatars, parser._r33ce716757fc8c, parser._r805c4bca2f0431);
      this.setStatus(this._rfb8da5675ebf36);
    } else {
      this.setStatus(this.errorMessage);
    }
  }, "_r9496bb8e6b2ffe");
  _r997e2c680c40ab = __name((e) => {
    if (!(e instanceof HotLooksMessageEvent)) return;
    let t = e.getParser().hotLooks.filter((r) => {
      let a = r.gender.toUpperCase();
      return (a === "M" || a === "F") && r.figureString !== "";
    });
    if (t.length > 0) {
      this._r9fd0fe63e5d199 = t;
    }
    if (this.finish("looks")) {
      this._r3a01b85e9bffce(t);
    }
  }, "_r997e2c680c40ab");
  _r3a01b85e9bffce(e) {
    if (
      this._r0bb3e15d13ecb5 != null &&
      (this._r635031fb29f99b != null && (this._r4e01ab085955c2 = e[0] ?? null),
      this.setStatus(e.length > 0 ? "" : this.errorMessage),
      this._r635031fb29f99b == null)
    )
      for (let t of e)
        this._rc855f5156b4e30(this._r0bb3e15d13ecb5, t.figureString, "", "avatar", (r) => {
          this._r3d549a0ec2ba3c(this._r6db13f500f7142, "avatar");
          this._r6db13f500f7142 = r;
          this._r4e01ab085955c2 = t;
          this._r3d549a0ec2ba3c(r, "selected");
        });
  }
  _r5998b833c6ae06 = __name((e) => {
    if (!(e instanceof _i038c70d438bf9e) || e.avatar == null) return;
    let { avatar: t, requestId: r } = e;
    if (r == null) return;
    let a = this._r5ef269e3b14594.get(r);
    let s = /^[1-9]\d*$/.test(t.id);
    if (!(!a || (s && a.name !== t.name))) {
      this._r5ef269e3b14594.delete(r);
      if (s && a.outfit) {
        _i3415c805986a62(t.id, a.outfit);
      }
      if (this.finish("create", r)) {
        if (this._nameField != null) {
          this._nameField.editable = true;
        }
        if (s) {
          this._r58ef0bb382bcd8 = t.id;
          this._rcb7540d525651c(t.id);
        } else {
          if (t.id === __dx.IdentityNotVerified) {
            this.setStatus(
              this.text("AVATAR_CREATE_EMAIL_UNVERIFIED", "Verify your email address before creating another avatar."),
              true,
            );
          } else {
            if (t.id === __dx.InvalidName) {
              this.setStatus("");
              this._r301d1257fb4f8f(
                this.text("login.create_avatar.choose_name.invalid_name", "That name cannot be used."),
              );
            } else {
              if (t.id === __dx.TooManyAvatars || t.id === __dx.OutOfSlots) {
                this._rbe55225b4f4808(false);
                this._r2a7b206da0a689(this.text("login.create_avatar.out_of_protos", "You have no free avatar slots."));
              } else {
                if (t.id === __dx.InvalidFigure) {
                  this._r9fd0fe63e5d199 = null;
                  this._r4e01ab085955c2 = null;
                  this._r6db13f500f7142 = null;
                  this._r0bb3e15d13ecb5?.destroyGridItems();
                  this.request("looks", () => new GetHotLooksMessageComposer(20));
                } else {
                  this.setStatus(this.errorMessage);
                }
              }
            }
          }
        }
      }
    }
  }, "_r5998b833c6ae06");
  _rcd23895eef7eb2 = __name((e) => {
    let t = e instanceof _i54b9df0c250b9e ? e.result : null;
    if (t == null || !this.finish("switch", t.requestId)) return;
    let events = this._toolbar.context.events;
    if (
      t.status === "OK" &&
      t.value !== "" &&
      events?.dispatchEvent != null &&
      events.hasEventListener?.(_i3fdd6962eadfb9._rc55f718b6f3d39)
    ) {
      this.close();
      events.dispatchEvent(new _i3fdd6962eadfb9(t.value));
    } else {
      this._r242e27f6e5286f("switch");
    }
  }, "_rcd23895eef7eb2");
  onWindowEvent = __name((e, t) => {
    if (
      !(
        !(e instanceof WindowEvent) ||
        e.type !== WindowMouseEvent.CLICK ||
        typeof t != "object" ||
        t == null ||
        !("name" in t)
      ) &&
      !(this._purchasePending?.operation === "create" || this._purchasePending?.operation === "switch")
    )
      switch (t.name) {
        case "header_button_close":
          this.close();
          break;
        case "cancel_creation":
          this._r94c79ca4359f4d();
          break;
        case "confirm_creation":
          if (this._r98ed2c7eec4d5d && this._purchasePending == null) {
            this._rc6c8600737be4b();
          }
          break;
      }
  }, "onWindowEvent");
};
