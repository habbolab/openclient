var Shader;
var initShader = __esm(() => {
  "use strict";

  initEventEmitter();
  initUid();
  initWarn();
  initGlProgram();
  initBindGroup();
  initGpuProgram();
  initRendererType();
  initShaderOverrides();
  initUniformGroup();
  Shader = class Shader extends EventEmitter {
    static {
      __name(this, "Shader");
    }
    constructor(e) {
      super();
      this.uid = uid("shader");
      this._uniformBindMap = Object.create(null);
      this._ownedBindGroups = [];
      this._destroyed = false;
      let {
        gpuProgram: t,
        glProgram: r,
        groups: a,
        resources: s,
        compatibleRenderers: o,
        groupMap: d,
        overrides: c,
      } = e;
      this._overrides = c ? ShaderOverrides.from(c) : null;
      this.gpuProgram = t;
      this.glProgram = r;
      if (o === void 0) {
        o = 0;
        if (t) {
          o |= RendererType.WEBGPU;
        }
        if (r) {
          o |= RendererType.WEBGL;
        }
      }
      this.compatibleRenderers = o;
      let f = {};
      if (d)
        for (let l in d)
          for (let b in d[l]) {
            let _ = d[l][b];
            f[_] = { group: l, binding: b, name: _ };
          }
      if (!s && !a) {
        s = {};
      }
      if (s && a) throw new Error("[Shader] Cannot have both resources and groups");
      if (!t && a && !d)
        throw new Error("[Shader] No group map or WebGPU shader provided - consider using resources instead.");
      if (t && a && !d) {
        let groups = t.structsAndGroups.groups;
        d = {};
        groups.forEach((b) => {
          d[b.group] = d[b.group] || {};
          d[b.group][b.binding] = b.name;
          f[b.name] = b;
        });
      } else if (s) {
        a = {};
        if (!d) {
          d = {};
        }
        if (t) {
          t.structsAndGroups.groups.forEach((_) => {
            d[_.group] = d[_.group] || {};
            d[_.group][_.binding] = _.name;
            f[_.name] = _;
          });
        }
        let l = 0;
        for (let b in s)
          if (!f[b]) {
            if (t && !r) {
              warn(`[Shader] the resource '${b}' matches no binding in the WGSL source \u2014 is the name correct?`);
            }
            if (!a[99]) {
              a[99] = new BindGroup();
              this._ownedBindGroups.push(a[99]);
            }
            f[b] = { group: 99, binding: l, name: b };
            d[99] = d[99] || {};
            d[99][l] = b;
            l++;
          }
        for (let b in s) {
          let _ = b;
          let u = s[b];
          if (!u.source && !u._resourceType) {
            u = new UniformGroupExport(u);
          }
          let p = f[_];
          if (p) {
            if (!a[p.group]) {
              a[p.group] = new BindGroup();
              this._ownedBindGroups.push(a[p.group]);
            }
            a[p.group].setResource(u, p.binding);
          }
        }
      }
      this.groups = a;
      this._uniformBindMap = d;
      this.resources = this._buildResourceAccessor(a, f);
    }
    addResource(e, t, r) {
      var a;
      var s;
      if (!(a = this._uniformBindMap)[t]) {
        a[t] = {};
      }
      if (!(s = this._uniformBindMap[t])[r]) {
        s[r] = e;
      }
      if (!this.groups[t]) {
        this.groups[t] = new BindGroup();
        this._ownedBindGroups.push(this.groups[t]);
      }
    }
    _buildResourceAccessor(e, t) {
      let r = {};
      for (let a in t) {
        let s = t[a];
        Object.defineProperty(r, s.name, {
          get() {
            return e[s.group].getResource(s.binding);
          },
          set(o) {
            e[s.group].setResource(o, s.binding);
          },
        });
      }
      return r;
    }
    destroy(e = false) {
      if (!this._destroyed) {
        this._destroyed = true;
        this.emit("destroy", this);
        if (e) {
          this.gpuProgram?.destroy();
          this.glProgram?.destroy();
        }
        this.gpuProgram = null;
        this.glProgram = null;
        this.removeAllListeners();
        this._uniformBindMap = null;
        this._ownedBindGroups.forEach((t) => {
          t.destroy();
        });
        this._ownedBindGroups = null;
        this.resources = null;
        this.groups = null;
        this._overrides = null;
      }
    }
    static from(e) {
      let { gpu: t, gl: r, ...a } = e;
      let s;
      let o;
      if (t) {
        s = GpuProgram.from(t);
      }
      if (r) {
        o = GlProgramExport.from(r);
      }
      return new Shader({ gpuProgram: s, glProgram: o, ...a });
    }
  };
});
