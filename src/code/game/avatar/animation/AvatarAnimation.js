var AvatarAnimation = class AvatarAnimation {
  static {
    __name(this, "AvatarAnimation");
  }
  static EMPTY_ARRAY = [];
  _id;
  _description;
  _frames = [];
  _frameDirectionData = [];
  _overrideFrameDirectionMap = null;
  _hasFrameDirectionData = false;
  _spriteData = null;
  _ra9d39ebbd8cdb4 = 0;
  _rb354dea5fb084c = null;
  _rbd41a463c47afe = [];
  _avatarData = null;
  _directionData = null;
  _overriddenActions = [];
  _overrideFrames = [];
  _overrideFrameDirections = null;
  _overrideFrameMap = null;
  _resetOnToggle;
  constructor(e, t) {
    this._id = getXmlAttribute(t, "name");
    this._description = getXmlAttribute(t, "desc", this._id);
    this._resetOnToggle = getXmlBooleanAttribute(t, "resetOnToggle");
    for (let s of getXmlChildren(t, "sprite")) {
      let spriteDataContainer = new SpriteDataContainer(this, s);
      this._rbd41a463c47afe.push(spriteDataContainer);
      if (spriteDataContainer.id === "avatar") {
        this._rb354dea5fb084c = spriteDataContainer;
      }
    }
    let r = getXmlChildren(t, "avatar")[0];
    if (r != null) {
      this._avatarData = new AvatarDataContainer(r);
    }
    let a = getXmlChildren(t, "direction")[0];
    if (a != null) {
      this._directionData = new DirectionDataContainer(a);
    }
    for (let s of getXmlChildren(t, "remove")) this._overriddenActions.push(getXmlAttribute(s, "id"));
    for (let s of getXmlChildren(t, "add")) this._overrideFrames.push(new AddDataContainer(s));
    for (let s of getXmlChildren(t, "override")) {
      this._overrideFrameDirectionMap ??= new HabboMap();
      this._overrideFrameMap ??= new HabboMap();
      this._overrideFrameDirections ??= new HabboMap();
      let xmlAttribute = getXmlAttribute(s, "name");
      let xmlAttribute2 = getXmlAttribute(s, "override");
      let c = [];
      let f = [];
      this._overrideFrameDirections.add(xmlAttribute2, xmlAttribute);
      this.parseFrames(c, f, getXmlChildren(s, "frame"), e);
      this._overrideFrameMap.add(xmlAttribute, c);
      this._overrideFrameDirectionMap.add(xmlAttribute, f);
    }
    this.parseFrames(this._frames, this._frameDirectionData, getXmlChildren(t, "frame"), e);
  }
  parseFrames(e, t, r, a) {
    for (let s of r) {
      let o = getXmlChildren(s, "direction")[0];
      let d = o == null ? null : new DirectionDataContainer(o);
      if (d != null) {
        this._hasFrameDirectionData = true;
      }
      let c = getXmlIntAttribute(s, "repeats", 1);
      if (c < 1) {
        c = 1;
      }
      for (let i = 0; i < c; i++) {
        let l = [];
        for (let b of getXmlChildren(s, "bodypart")) {
          let actionDefinition = a.getActionDefinition(getXmlAttribute(b, "action"));
          l.push(new AnimationLayerData(b, AnimationLayerData.TYPE_BODYPART, actionDefinition));
        }
        for (let b of getXmlChildren(s, "fx")) {
          let actionDefinition = a.getActionDefinition(getXmlAttribute(b, "action"));
          l.push(new AnimationLayerData(b, AnimationLayerData.TYPE_FX, actionDefinition));
        }
        e.push(l);
        t.push(d);
      }
    }
  }
  frameCount(e = null) {
    return e == null || e === "" ? this._frames.length : (this._overrideFrameMap?.getValue(e)?.length ?? 0);
  }
  hasOverriddenActions() {
    return (this._overrideFrameDirections?.length ?? 0) > 0;
  }
  overriddenActionNames() {
    return this._overrideFrameDirections?.getKeys() ?? null;
  }
  overridingAction(e) {
    return this._overrideFrameDirections?.getValue(e) ?? null;
  }
  getFrame(e, t = null) {
    let r = [];
    if (t == null || t === "") {
      if (this._frames.length > 0) {
        r = this._frames[e % this._frames.length];
      }
    } else {
      let value = this._overrideFrameMap?.getValue(t);
      if (value != null && value.length > 0) {
        r = value[e % value.length];
      }
    }
    return r;
  }
  getAnimatedBodyPartIds(e, t = null) {
    let r = [];
    for (let a of this.getFrame(e, t))
      if (a.type === AnimationLayerData.TYPE_BODYPART) r.push(a.id);
      else if (a.type === AnimationLayerData.TYPE_FX)
        for (let s of this._overrideFrames)
          if (s.id === a.id) {
            r.push(s.align);
          }
    return r;
  }
  getLayerData(e, t, r = null) {
    for (let a of this.getFrame(e, r)) {
      if (a.id === t) return a;
      if (a.type === AnimationLayerData.TYPE_FX) {
        for (let s of this._overrideFrames) if (s.align === t && s.id === a.id) return a;
      }
    }
    return null;
  }
  getDirectionOffset(e, t = null) {
    e |= 0;
    let r = this._frameDirectionData;
    if (t && this._overrideFrameDirectionMap != null) {
      r = this._overrideFrameDirectionMap.getValue(t);
    }
    if (r != null && r.length > 0) {
      let a = ((e % r.length) + r.length) % r.length;
      let s = r[a];
      if (s != null) return s.offset;
    }
    return this._directionData?.offset ?? 0;
  }
  hasAvatarData() {
    return this._avatarData != null;
  }
  hasDirectionData() {
    return this._directionData != null || this._hasFrameDirectionData;
  }
  hasAddData() {
    return this._overrideFrames.length > 0;
  }
  getAddData(e) {
    for (let t of this._overrideFrames) if (t.id === e) return t;
    return null;
  }
  get id() {
    return this._id;
  }
  _rec31441fc2bca5(e, t, r) {
    if (this._spriteData == null) {
      this._spriteData = new Map();
      this._spriteData.set(
        "",
        AvatarAnimation._ra6d0ea0145081b(this._frames, AnimationLayerData.TYPE_BODYPART, AvatarBodyPartType.HEAD),
      );
      for (let s of this._overrideFrameMap?.getKeys() ?? []) {
        let value = this._overrideFrameMap.getValue(s);
        this._spriteData.set(
          s,
          AvatarAnimation._ra6d0ea0145081b(value, AnimationLayerData.TYPE_BODYPART, AvatarBodyPartType.HEAD),
        );
      }
      if (this._rb354dea5fb084c != null) {
        this._ra9d39ebbd8cdb4 = AvatarAnimation._ra6d0ea0145081b(
          this._frames,
          AnimationLayerData.TYPE_FX,
          this._rb354dea5fb084c.id,
        );
      }
    }
    let a = e?.actionType === AvatarAction.EFFECT ? (this._spriteData.get(e.overridingAction || "") ?? 0) : 0;
    if (r && this._rb354dea5fb084c != null) {
      a += this._ra9d39ebbd8cdb4 + this._rb354dea5fb084c.getDirectionOffsetY(t);
    }
    return a;
  }
  static _ra6d0ea0145081b(e, t, r) {
    let a = 0;
    for (let s of e) a += s.find((o) => o.type === t && o.id === r)?.dy ?? 0;
    return e.length === 0 ? 0 : a / e.length;
  }
  get spriteData() {
    return this._rbd41a463c47afe;
  }
  get avatarData() {
    return this._avatarData;
  }
  get directionData() {
    return this._directionData;
  }
  get removeData() {
    return this._overriddenActions.length > 0 ? this._overriddenActions : AvatarAnimation.EMPTY_ARRAY;
  }
  get addData() {
    return this._overrideFrames.length > 0 ? this._overrideFrames : AvatarAnimation.EMPTY_ARRAY;
  }
  get resetOnToggle() {
    return this._resetOnToggle;
  }
  toString() {
    return this._description;
  }
};
