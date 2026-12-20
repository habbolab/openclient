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
  constructor(renderManager) {
    super();
    this._renderManager = renderManager;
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
  initActions(assetLibraryCollection, t) {
    if (t != null) {
      this._actionManager = new AvatarActionManager(assetLibraryCollection, t);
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
  registerAnimations(assetLibraryCollection, t = "fx", r = 200) {
    for (let i = 0; i < r; i++) {
      let s = `${t}${i}`;
      if (!assetLibraryCollection.hasAsset(s)) continue;
      let content = assetLibraryCollection.getAssetByName(s)?.content;
      if (content != null) {
        this._animationManager.registerAnimation(this, content);
      }
    }
  }
  registerAnimation(e) {
    this._animationManager.registerAnimation(this, e);
  }
  getPartColor(avatarFigureContainer, t, r = 0) {
    let partColorIds = avatarFigureContainer.getPartColorIds(t);
    if (partColorIds == null || partColorIds.length < r) return null;
    let setType = this._figureData.getSetType(t);
    if (setType == null) return null;
    let palette = this._figureData.getPalette(setType.paletteID);
    return palette == null ? null : palette.getColor(partColorIds[r]);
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
    let mandatorySetTypeIds = this._figureData.getMandatorySetTypeIds(e, t);
    r.set(t, mandatorySetTypeIds);
    return mandatorySetTypeIds;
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
  getActiveBodyPartIds(activeActionData, t) {
    let r = [];
    let a = [];
    let geometryType = activeActionData.definition?.geometryType ?? "";
    if (activeActionData.definition?.isAnimation) {
      let o = `${activeActionData.definition.state}.${activeActionData.actionParameter}`;
      let animation = this._animationManager.getAnimation(o);
      if (animation != null) {
        r.push(...animation.getAnimatedBodyPartIds(0, activeActionData.overridingAction));
        for (let c of animation.removeData) {
          let bodyPartOfItem = this._geometry?.getBodyPartOfItem(geometryType, c, t) ?? null;
          if (bodyPartOfItem != null && !a.includes(bodyPartOfItem.id)) {
            a.push(bodyPartOfItem.id);
          }
        }
        if (animation.hasAddData())
          for (let c of animation.addData) {
            let bodyPart = this._geometry?.getBodyPart(geometryType, c.align) ?? null;
            if (bodyPart != null) {
              let l = new DOMParser().parseFromString(
                `<item id="${c.id}" x="0" y="0" z="0" radius="0.01" nx="0" ny="0" nz="-1" double="1" />`,
                "text/xml",
              );
              let b = new DOMParser().parseFromString(`<part set-type="${c.id}" />`, "text/xml");
              bodyPart.addPart(l.documentElement, t);
              let _ = this._partSetsData.addPartDefinition(b.documentElement);
              _.appendToFigure = true;
              if (c.base === "") {
                _.staticId = 1;
              }
              if (!a.includes(bodyPart.id)) {
                a.push(bodyPart.id);
              }
            }
          }
      }
      for (let c of r) {
        let bodyPart = this._geometry?.getBodyPart(geometryType, c) ?? null;
        if (bodyPart != null && !a.includes(bodyPart.id)) {
          a.push(bodyPart.id);
        }
      }
    } else if (activeActionData.definition != null) {
      r.push(...this._partSetsData.getActiveParts(activeActionData.definition));
      for (let o of r) {
        let bodyPartOfItem = this._geometry?.getBodyPartOfItem(geometryType, o, t) ?? null;
        if (bodyPartOfItem != null && !a.includes(bodyPartOfItem.id)) {
          a.push(bodyPartOfItem.id);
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
  getFrameBodyPartOffset(activeActionData, t, r, a) {
    if (activeActionData.definition == null) return AnimationAction.DEFAULT_OFFSET;
    let action = this._animationData.getAction(activeActionData.definition);
    return action != null ? action.getFrameBodyPartOffset(t, r, a) : AnimationAction.DEFAULT_OFFSET;
  }
  getParts(e, avatarFigureContainer, activeActionData, a, s, o, d, map = null) {
    if (activeActionData == null || activeActionData.definition == null) return null;
    let activeParts = this._partSetsData.getActiveParts(activeActionData.definition);
    let l = null;
    let b = [];
    let _ = [0];
    let action = this._animationData.getAction(activeActionData.definition);
    if (activeActionData.definition.isAnimation) {
      let w = `${activeActionData.definition.state}.${activeActionData.actionParameter}`;
      l = this._animationManager.getAnimation(w);
      if (l != null) {
        _ = this.getPopulatedArray(l.frameCount(activeActionData.overridingAction));
        for (let I of l.getAnimatedBodyPartIds(0, activeActionData.overridingAction))
          if (I === e) {
            let bodyPart = this._geometry?.getBodyPart(a, I) ?? null;
            if (bodyPart != null) for (let W of bodyPart.getDynamicParts(d)) activeParts.push(W.id);
          }
      }
    }
    let parts = this._geometry?.getParts(a, e, s, activeParts, d) ?? [];
    let partTypeIds = avatarFigureContainer.getPartTypeIds();
    for (let w of partTypeIds) {
      if (map?.get(w) != null) continue;
      let partSetId = avatarFigureContainer.getPartSetId(w);
      let partColorIds = avatarFigureContainer.getPartColorIds(w);
      let setType = this._figureData.getSetType(w);
      if (setType == null) continue;
      let palette = this._figureData.getPalette(setType.paletteID);
      if (palette == null) continue;
      let partSet = setType.getPartSet(partSetId);
      if (partSet != null) {
        o = o.concat(partSet.isPreSelectable);
        for (let S of partSet.parts) {
          if (!parts.includes(S.type)) continue;
          let V = _;
          if (action != null) {
            let part = action.getPart(S.type);
            if (part != null) {
              V = part.frames;
            }
          }
          let z = activeActionData.definition;
          if (!activeParts.includes(S.type)) {
            z =
              activeActionData.definition.geometryType === GeometryType.HORIZONTAL
                ? (this._defaultLayActionDefinition ?? activeActionData.definition)
                : (this._defaultAction ?? activeActionData.definition);
          }
          let partDefinition = this._partSetsData.getPartDefinition(S.type);
          let Y = partDefinition == null ? S.type : partDefinition.flippedSetType;
          if (Y === "") {
            Y = S.type;
          }
          let te = null;
          if (partColorIds != null && partColorIds.length > S.colorLayerIndex - 1) {
            te = palette.getColor(partColorIds[S.colorLayerIndex - 1]);
          }
          b.push(
            new AvatarImagePartContainer(e, S.type, String(S.id), te, V, z, S.colorLayerIndex > 0, S.paletteMap, Y),
          );
        }
      }
    }
    let v = [];
    for (let w of parts) {
      let I = false;
      let C = null;
      let W = map?.get(w) != null;
      for (let Y of b)
        if (Y.partType === w) {
          if (W) {
            C = Y.color;
          } else {
            I = true;
            if (!o.includes(w)) {
              v.push(Y);
            }
          }
        }
      if (I) continue;
      if (W) {
        let Y = map?.get(w) ?? "";
        let te = _;
        if (action != null) {
          let part = action.getPart(w);
          if (part != null) {
            te = part.frames;
          }
        }
        v.push(new AvatarImagePartContainer(e, w, Y, C, te, activeActionData.definition, C != null, -1, w, false, 1));
        continue;
      }
      if (!activeParts.includes(w)) continue;
      let bodyPartOfItem = this._geometry?.getBodyPartOfItem(a, w, d) ?? null;
      if (bodyPartOfItem == null || e !== bodyPartOfItem.id) continue;
      let partDefinition = this._partSetsData.getPartDefinition(w);
      if (partDefinition == null || !partDefinition.appendToFigure) continue;
      let S = activeActionData.actionParameter !== "" ? activeActionData.actionParameter : "1";
      if (partDefinition.hasStaticId()) {
        S = String(partDefinition.staticId);
      }
      let V = false;
      let z = 1;
      if (l != null) {
        let addData = l.getAddData(w);
        if (addData != null) {
          V = addData.isBlended;
          z = addData.blend;
        }
      }
      let X = _;
      if (action != null) {
        let part = action.getPart(w);
        if (part != null) {
          X = part.frames;
        }
      }
      v.push(new AvatarImagePartContainer(e, w, S, null, X, activeActionData.definition, false, -1, w, V, z));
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
    for (let i = 0; i < e; i++) t.push(i);
    return t;
  }
  displayGeometry(stage) {
    let bitmapData = new BitmapData(960, 540, false, 4294967295);
    let bitmap = new Bitmap();
    bitmap.bitmapData = bitmapData;
    stage.addChild(bitmap);
    let a = bitmapData.width / 2;
    let s = bitmapData.height / 2;
    let o = 200;
    for (let d of this._geometry?.getBodyPartIdsInAvatarSet("full") ?? []) {
      let bodyPart = this._geometry?.getBodyPart("vertical", d) ?? null;
      if (bodyPart == null) continue;
      let f = bodyPart.location.x * o;
      let l = bodyPart.location.z * o;
      let b = bodyPart.radius * o;
      let shape = new Shape();
      shape.graphics.lineStyle(1, 4294901760, 1);
      shape.graphics.drawRect(0, 0, Math.max(2, b), Math.max(2, b));
      shape.x = a + f;
      shape.y = s + l;
      stage.addChild(shape);
      let textField = new TextField();
      textField.text = d;
      textField.textColor = 4294901760;
      textField.x = a + f + b - textField.textWidth - 5;
      textField.y = s + l - 5;
      stage.addChild(textField);
    }
  }
  getItemIds() {
    let actionDefinition = this._actionManager?.getActionDefinition("CarryItem");
    return actionDefinition instanceof AvatarActionDefinition ? Array.from(actionDefinition.params.keys()) : [];
  }
};
