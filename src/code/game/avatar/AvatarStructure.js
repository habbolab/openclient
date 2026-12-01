var AvatarStructure = class extends EventDispatcherWrapper {
  static {
    __name(this, "AvatarStructure");
  }
  _renderManager;
  _geometry = null;
  _actionManager = null;
  _figureData;
  _partSetsData;
  _animationData;
  _animationManager;
  _defaultAction = null;
  _defaultLayActionDefinition = null;
  _mandatorySetTypeIds = new Map();
  constructor(e) {
    super();
    this._renderManager = e;
    this._figureData = new FigureSetData();
    this._partSetsData = new PartSetsData();
    this._animationData = new AnimationData();
    this._animationManager = new AnimationManager();
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._renderManager = null;
      this._geometry = null;
      this._actionManager = null;
      this._defaultAction = null;
      this._defaultLayActionDefinition = null;
      this._mandatorySetTypeIds.clear();
    }
  }
  init() {
    this._mandatorySetTypeIds = new Map();
  }
  initGeometry(e) {
    if (e != null) {
      this._geometry = new AvatarModelGeometry(e);
    }
  }
  initActions(e, t) {
    if (t != null) {
      this._actionManager = new AvatarActionManager(e, t);
      this._defaultAction = this._actionManager.getDefaultAction();
      this._defaultLayActionDefinition = this._actionManager.getDefaultLayAction();
    }
  }
  updateActions(e) {
    this._actionManager?.updateActions(e);
    this._defaultAction = this._actionManager?.getDefaultAction() ?? null;
    this._defaultLayActionDefinition = this._actionManager?.getDefaultLayAction() ?? null;
  }
  initPartSets(e) {
    return e == null
      ? false
      : this._partSetsData.parse(e)
        ? ((this._partSetsData.getPartDefinition("ri").appendToFigure = true),
          (this._partSetsData.getPartDefinition("li").appendToFigure = true),
          true)
        : false;
  }
  initAnimation(e) {
    return e == null ? false : this._animationData.parse(e);
  }
  initFigureData(e) {
    return e == null ? false : this._figureData.parse(e);
  }
  injectFigureData(e) {
    this._figureData.injectXML(e);
  }
  registerAnimations(e, t = "fx", r = 200) {
    for (let a = 0; a < r; a++) {
      let s = `${t}${a}`;
      if (!e.hasAsset(s)) continue;
      let o = e.getAssetByName(s)?.content;
      if (o != null) {
        this._animationManager.registerAnimation(this, o);
      }
    }
  }
  registerAnimation(e) {
    this._animationManager.registerAnimation(this, e);
  }
  getPartColor(e, t, r = 0) {
    let a = e.getPartColorIds(t);
    if (a == null || a.length < r) return null;
    let s = this._figureData.getSetType(t);
    if (s == null) return null;
    let o = this._figureData.getPalette(s.paletteID);
    return o == null ? null : o.getColor(a[r]);
  }
  getBodyPartData(e, t, r) {
    return this._animationManager.getLayerData(e, t, r);
  }
  getAnimation(e) {
    return this._animationManager.getAnimation(e);
  }
  getActionDefinition(e) {
    return this._actionManager?.getActionDefinition(e) ?? null;
  }
  getDefaultActionDefinition() {
    return this._defaultAction;
  }
  getDefaultLayActionDefinition() {
    return this._defaultLayActionDefinition;
  }
  getActionDefinitionWithState(e) {
    return this._actionManager?.getActionDefinitionWithState(e) ?? null;
  }
  isMainAvatarSet(e) {
    return this._geometry?.isMainAvatarSet(e) ?? false;
  }
  sortActions(e) {
    return this._actionManager?.sortActions(e) ?? [];
  }
  maxFrames(e) {
    let t = 0;
    for (let r of e)
      if (r.definition != null) {
        t = Math.max(t, this._animationData.getFrameCount(r.definition));
      }
    return t;
  }
  getMandatorySetTypeIds(e, t) {
    let r = this._mandatorySetTypeIds.get(e);
    if (r == null) {
      r = new Map();
      this._mandatorySetTypeIds.set(e, r);
    }
    let a = r.get(t);
    if (a != null) return a;
    let s = this._figureData.getMandatorySetTypeIds(e, t);
    r.set(t, s);
    return s;
  }
  getDefaultPartSet(e, t) {
    return this._figureData.getDefaultPartSet(e, t);
  }
  getCanvasOffsets(e, t, r) {
    return this._actionManager?.getCanvasOffsets(e, t, r) ?? null;
  }
  getCanvas(e, t) {
    return this._geometry?.getCanvas(e, t) ?? null;
  }
  removeDynamicItems(e) {
    this._geometry?.removeDynamicItems(e);
  }
  getActiveBodyPartIds(e, t) {
    let r = [];
    let a = [];
    let s = e.definition?.geometryType ?? "";
    if (e.definition?.isAnimation) {
      let o = `${e.definition.state}.${e.actionParameter}`;
      let d = this._animationManager.getAnimation(o);
      if (d != null) {
        r.push(...d.getAnimatedBodyPartIds(0, e.overridingAction));
        for (let c of d.removeData) {
          let f = this._geometry?.getBodyPartOfItem(s, c, t) ?? null;
          if (f != null && !a.includes(f.id)) {
            a.push(f.id);
          }
        }
        if (d.hasAddData())
          for (let c of d.addData) {
            let f = this._geometry?.getBodyPart(s, c.align) ?? null;
            if (f != null) {
              let l = new DOMParser().parseFromString(
                `<item id="${c.id}" x="0" y="0" z="0" radius="0.01" nx="0" ny="0" nz="-1" double="1" />`,
                "text/xml",
              );
              let b = new DOMParser().parseFromString(`<part set-type="${c.id}" />`, "text/xml");
              f.addPart(l.documentElement, t);
              let _ = this._partSetsData.addPartDefinition(b.documentElement);
              _.appendToFigure = true;
              if (c.base === "") {
                _.staticId = 1;
              }
              if (!a.includes(f.id)) {
                a.push(f.id);
              }
            }
          }
      }
      for (let c of r) {
        let f = this._geometry?.getBodyPart(s, c) ?? null;
        if (f != null && !a.includes(f.id)) {
          a.push(f.id);
        }
      }
    } else if (e.definition != null) {
      r.push(...this._partSetsData.getActiveParts(e.definition));
      for (let o of r) {
        let d = this._geometry?.getBodyPartOfItem(s, o, t) ?? null;
        if (d != null && !a.includes(d.id)) {
          a.push(d.id);
        }
      }
    }
    return a;
  }
  getBodyPartsUnordered(e) {
    return this._geometry?.getBodyPartIdsInAvatarSet(e) ?? [];
  }
  getBodyParts(e, t, r) {
    let a = AvatarDirectionAngle.DIRECTION_TO_ANGLE[r] ?? 0;
    return this._geometry?.getBodyPartsAtAngle(e, a, t) ?? [];
  }
  getFrameBodyPartOffset(e, t, r, a) {
    if (e.definition == null) return AnimationAction.DEFAULT_OFFSET;
    let s = this._animationData.getAction(e.definition);
    return s != null ? s.getFrameBodyPartOffset(t, r, a) : AnimationAction.DEFAULT_OFFSET;
  }
  getParts(e, t, r, a, s, o, d, c = null) {
    if (r == null || r.definition == null) return null;
    let f = this._partSetsData.getActiveParts(r.definition);
    let l = null;
    let b = [];
    let _ = [0];
    let u = this._animationData.getAction(r.definition);
    if (r.definition.isAnimation) {
      let w = `${r.definition.state}.${r.actionParameter}`;
      l = this._animationManager.getAnimation(w);
      if (l != null) {
        _ = this.getPopulatedArray(l.frameCount(r.overridingAction));
        for (let I of l.getAnimatedBodyPartIds(0, r.overridingAction))
          if (I === e) {
            let C = this._geometry?.getBodyPart(a, I) ?? null;
            if (C != null) for (let E of C.getDynamicParts(d)) f.push(E.id);
          }
      }
    }
    let p = this._geometry?.getParts(a, e, s, f, d) ?? [];
    let m = t.getPartTypeIds();
    for (let w of m) {
      if (c?.get(w) != null) continue;
      let I = t.getPartSetId(w);
      let C = t.getPartColorIds(w);
      let E = this._figureData.getSetType(w);
      if (E == null) continue;
      let R = this._figureData.getPalette(E.paletteID);
      if (R == null) continue;
      let k = E.getPartSet(I);
      if (k != null) {
        o = o.concat(k.isPreSelectable);
        for (let S of k.parts) {
          if (!p.includes(S.type)) continue;
          let G = _;
          if (u != null) {
            let te = u.getPart(S.type);
            if (te != null) {
              G = te.frames;
            }
          }
          let z = r.definition;
          if (!f.includes(S.type)) {
            z =
              r.definition.geometryType === GeometryType.HORIZONTAL
                ? (this._defaultLayActionDefinition ?? r.definition)
                : (this._defaultAction ?? r.definition);
          }
          let Y = this._partSetsData.getPartDefinition(S.type);
          let X = Y == null ? S.type : Y.flippedSetType;
          if (X === "") {
            X = S.type;
          }
          let ee = null;
          if (C != null && C.length > S.colorLayerIndex - 1) {
            ee = R.getColor(C[S.colorLayerIndex - 1]);
          }
          b.push(
            new AvatarImagePartContainer(e, S.type, String(S.id), ee, G, z, S.colorLayerIndex > 0, S.paletteMap, X),
          );
        }
      }
    }
    let v = [];
    for (let w of p) {
      let I = false;
      let C = null;
      let E = c?.get(w) != null;
      for (let X of b)
        if (X.partType === w) {
          if (E) {
            C = X.color;
          } else {
            I = true;
            if (!o.includes(w)) {
              v.push(X);
            }
          }
        }
      if (I) continue;
      if (E) {
        let X = c?.get(w) ?? "";
        let ee = _;
        if (u != null) {
          let te = u.getPart(w);
          if (te != null) {
            ee = te.frames;
          }
        }
        v.push(new AvatarImagePartContainer(e, w, X, C, ee, r.definition, C != null, -1, w, false, 1));
        continue;
      }
      if (!f.includes(w)) continue;
      let R = this._geometry?.getBodyPartOfItem(a, w, d) ?? null;
      if (R == null || e !== R.id) continue;
      let k = this._partSetsData.getPartDefinition(w);
      if (k == null || !k.appendToFigure) continue;
      let S = r.actionParameter !== "" ? r.actionParameter : "1";
      if (k.hasStaticId()) {
        S = String(k.staticId);
      }
      let G = false;
      let z = 1;
      if (l != null) {
        let X = l.getAddData(w);
        if (X != null) {
          G = X.isBlended;
          z = X.blend;
        }
      }
      let Y = _;
      if (u != null) {
        let X = u.getPart(w);
        if (X != null) {
          Y = X.frames;
        }
      }
      v.push(new AvatarImagePartContainer(e, w, S, null, Y, r.definition, false, -1, w, G, z));
    }
    return v;
  }
  get figureData() {
    return this._figureData;
  }
  get animationManager() {
    return this._animationManager;
  }
  get renderManager() {
    return this._renderManager;
  }
  getPopulatedArray(e) {
    let t = [];
    for (let r = 0; r < e; r++) t.push(r);
    return t;
  }
  displayGeometry(e) {
    let t = new BitmapData(960, 540, false, 4294967295);
    let r = new Bitmap();
    r.bitmapData = t;
    e.addChild(r);
    let a = t.width / 2;
    let s = t.height / 2;
    let o = 200;
    for (let d of this._geometry?.getBodyPartIdsInAvatarSet("full") ?? []) {
      let c = this._geometry?.getBodyPart("vertical", d) ?? null;
      if (c == null) continue;
      let f = c.location.x * o;
      let l = c.location.z * o;
      let b = c.radius * o;
      let _ = new Shape();
      _.graphics.lineStyle(1, 4294901760, 1);
      _.graphics.drawRect(0, 0, Math.max(2, b), Math.max(2, b));
      _.x = a + f;
      _.y = s + l;
      e.addChild(_);
      let u = new TextField();
      u.text = d;
      u.textColor = 4294901760;
      u.x = a + f + b - u.textWidth - 5;
      u.y = s + l - 5;
      e.addChild(u);
    }
  }
  getItemIds() {
    let e = this._actionManager?.getActionDefinition("CarryItem");
    return e instanceof AvatarActionDefinition ? Array.from(e.params.keys()) : [];
  }
};
