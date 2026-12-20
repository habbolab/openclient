var uniformSingleSetters = {
  f32(i, e, t, r, a, s, o) {
    if (t !== r) {
      e.value = r;
      o.uniform1f(a[i].location, r);
    }
  },
  "vec2<f32>"(i, e, t, r, a, s, o) {
    if (t[0] !== r[0] || t[1] !== r[1]) {
      t[0] = r[0];
      t[1] = r[1];
      o.uniform2f(a[i].location, r[0], r[1]);
    }
  },
  "vec3<f32>"(i, e, t, r, a, s, o) {
    if (t[0] !== r[0] || t[1] !== r[1] || t[2] !== r[2]) {
      t[0] = r[0];
      t[1] = r[1];
      t[2] = r[2];
      o.uniform3f(a[i].location, r[0], r[1], r[2]);
    }
  },
  "vec4<f32>"(i, e, t, r, a, s, o) {
    if (t[0] !== r[0] || t[1] !== r[1] || t[2] !== r[2] || t[3] !== r[3]) {
      t[0] = r[0];
      t[1] = r[1];
      t[2] = r[2];
      t[3] = r[3];
      o.uniform4f(a[i].location, r[0], r[1], r[2], r[3]);
    }
  },
  i32(i, e, t, r, a, s, o) {
    if (t !== r) {
      e.value = r;
      o.uniform1i(a[i].location, r);
    }
  },
  "vec2<i32>"(i, e, t, r, a, s, o) {
    if (t[0] !== r[0] || t[1] !== r[1]) {
      t[0] = r[0];
      t[1] = r[1];
      o.uniform2i(a[i].location, r[0], r[1]);
    }
  },
  "vec3<i32>"(i, e, t, r, a, s, o) {
    if (t[0] !== r[0] || t[1] !== r[1] || t[2] !== r[2]) {
      t[0] = r[0];
      t[1] = r[1];
      t[2] = r[2];
      o.uniform3i(a[i].location, r[0], r[1], r[2]);
    }
  },
  "vec4<i32>"(i, e, t, r, a, s, o) {
    if (t[0] !== r[0] || t[1] !== r[1] || t[2] !== r[2] || t[3] !== r[3]) {
      t[0] = r[0];
      t[1] = r[1];
      t[2] = r[2];
      t[3] = r[3];
      o.uniform4i(a[i].location, r[0], r[1], r[2], r[3]);
    }
  },
  u32(i, e, t, r, a, s, o) {
    if (t !== r) {
      e.value = r;
      o.uniform1ui(a[i].location, r);
    }
  },
  "vec2<u32>"(i, e, t, r, a, s, o) {
    if (t[0] !== r[0] || t[1] !== r[1]) {
      t[0] = r[0];
      t[1] = r[1];
      o.uniform2ui(a[i].location, r[0], r[1]);
    }
  },
  "vec3<u32>"(i, e, t, r, a, s, o) {
    if (t[0] !== r[0] || t[1] !== r[1] || t[2] !== r[2]) {
      t[0] = r[0];
      t[1] = r[1];
      t[2] = r[2];
      o.uniform3ui(a[i].location, r[0], r[1], r[2]);
    }
  },
  "vec4<u32>"(i, e, t, r, a, s, o) {
    if (t[0] !== r[0] || t[1] !== r[1] || t[2] !== r[2] || t[3] !== r[3]) {
      t[0] = r[0];
      t[1] = r[1];
      t[2] = r[2];
      t[3] = r[3];
      o.uniform4ui(a[i].location, r[0], r[1], r[2], r[3]);
    }
  },
  bool(i, e, t, r, a, s, o) {
    if (t !== r) {
      e.value = r;
      o.uniform1i(a[i].location, r);
    }
  },
  "vec2<bool>"(i, e, t, r, a, s, o) {
    if (t[0] !== r[0] || t[1] !== r[1]) {
      t[0] = r[0];
      t[1] = r[1];
      o.uniform2i(a[i].location, r[0], r[1]);
    }
  },
  "vec3<bool>"(i, e, t, r, a, s, o) {
    if (t[0] !== r[0] || t[1] !== r[1] || t[2] !== r[2]) {
      t[0] = r[0];
      t[1] = r[1];
      t[2] = r[2];
      o.uniform3i(a[i].location, r[0], r[1], r[2]);
    }
  },
  "vec4<bool>"(i, e, t, r, a, s, o) {
    if (t[0] !== r[0] || t[1] !== r[1] || t[2] !== r[2] || t[3] !== r[3]) {
      t[0] = r[0];
      t[1] = r[1];
      t[2] = r[2];
      t[3] = r[3];
      o.uniform4i(a[i].location, r[0], r[1], r[2], r[3]);
    }
  },
  "mat2x2<f32>"(i, e, t, r, a, s, o) {
    o.uniformMatrix2fv(a[i].location, false, r);
  },
  "mat3x3<f32>"(i, e, t, r, a, s, o) {
    o.uniformMatrix3fv(a[i].location, false, r);
  },
  "mat4x4<f32>"(i, e, t, r, a, s, o) {
    o.uniformMatrix4fv(a[i].location, false, r);
  },
};
var uniformArraySetters = {
  f32(i, e, t, r, a, s, o) {
    o.uniform1fv(a[i].location, r);
  },
  "vec2<f32>"(i, e, t, r, a, s, o) {
    o.uniform2fv(a[i].location, r);
  },
  "vec3<f32>"(i, e, t, r, a, s, o) {
    o.uniform3fv(a[i].location, r);
  },
  "vec4<f32>"(i, e, t, r, a, s, o) {
    o.uniform4fv(a[i].location, r);
  },
  "mat2x2<f32>"(i, e, t, r, a, s, o) {
    o.uniformMatrix2fv(a[i].location, false, r);
  },
  "mat3x3<f32>"(i, e, t, r, a, s, o) {
    o.uniformMatrix3fv(a[i].location, false, r);
  },
  "mat4x4<f32>"(i, e, t, r, a, s, o) {
    o.uniformMatrix4fv(a[i].location, false, r);
  },
  i32(i, e, t, r, a, s, o) {
    o.uniform1iv(a[i].location, r);
  },
  "vec2<i32>"(i, e, t, r, a, s, o) {
    o.uniform2iv(a[i].location, r);
  },
  "vec3<i32>"(i, e, t, r, a, s, o) {
    o.uniform3iv(a[i].location, r);
  },
  "vec4<i32>"(i, e, t, r, a, s, o) {
    o.uniform4iv(a[i].location, r);
  },
  u32(i, e, t, r, a, s, o) {
    o.uniform1iv(a[i].location, r);
  },
  "vec2<u32>"(i, e, t, r, a, s, o) {
    o.uniform2iv(a[i].location, r);
  },
  "vec3<u32>"(i, e, t, r, a, s, o) {
    o.uniform3iv(a[i].location, r);
  },
  "vec4<u32>"(i, e, t, r, a, s, o) {
    o.uniform4iv(a[i].location, r);
  },
  bool(i, e, t, r, a, s, o) {
    o.uniform1iv(a[i].location, r);
  },
  "vec2<bool>"(i, e, t, r, a, s, o) {
    o.uniform2iv(a[i].location, r);
  },
  "vec3<bool>"(i, e, t, r, a, s, o) {
    o.uniform3iv(a[i].location, r);
  },
  "vec4<bool>"(i, e, t, r, a, s, o) {
    o.uniform4iv(a[i].location, r);
  },
};
var uniformParserSetters = [
  (i, e, t, r, a, s, o) => {
    o.uniformMatrix3fv(a[i].location, false, s[i].toArray(true));
  },
  (i, e, t, r, a, s, o) => {
    t = a[i].value;
    r = s[i];
    if (t[0] !== r.x || t[1] !== r.y || t[2] !== r.width || t[3] !== r.height) {
      t[0] = r.x;
      t[1] = r.y;
      t[2] = r.width;
      t[3] = r.height;
      o.uniform4f(a[i].location, r.x, r.y, r.width, r.height);
    }
  },
  (i, e, t, r, a, s, o) => {
    t = a[i].value;
    r = s[i];
    if (t[0] !== r.x || t[1] !== r.y) {
      t[0] = r.x;
      t[1] = r.y;
      o.uniform2f(a[i].location, r.x, r.y);
    }
  },
  (i, e, t, r, a, s, o) => {
    t = a[i].value;
    r = s[i];
    if (t[0] !== r.red || t[1] !== r.green || t[2] !== r.blue || t[3] !== r.alpha) {
      t[0] = r.red;
      t[1] = r.green;
      t[2] = r.blue;
      t[3] = r.alpha;
      o.uniform4f(a[i].location, r.red, r.green, r.blue, r.alpha);
    }
  },
  (i, e, t, r, a, s, o) => {
    t = a[i].value;
    r = s[i];
    if (t[0] !== r.red || t[1] !== r.green || t[2] !== r.blue) {
      t[0] = r.red;
      t[1] = r.green;
      t[2] = r.blue;
      o.uniform3f(a[i].location, r.red, r.green, r.blue);
    }
  },
];
function generateUniformsSyncPolyfill(i, e) {
  let t = {};
  for (let r in i.uniformStructures) {
    if (!e[r]) continue;
    let a = i.uniformStructures[r];
    let s = false;
    for (let i = 0; i < uniformParsers.length; i++) {
      let d = uniformParsers[i];
      if (a.type === d.type && d.test(a)) {
        t[r] = uniformParserSetters[i];
        s = true;
        break;
      }
    }
    if (!s) {
      let o = a.size === 1 ? uniformSingleSetters : uniformArraySetters;
      t[r] = o[a.type];
    }
  }
  return (r, a, s) => {
    let o = s.gl;
    for (let d in t) {
      let c = a[d];
      let f = r[d];
      let value = r[d].value;
      t[d](d, f, value, c, r, a, o);
    }
  };
}
__name(generateUniformsSyncPolyfill, "generateUniformsSyncPolyfill");
function selfInstall() {
  Object.assign(AbstractRendererExport.prototype, { _unsafeEvalCheck() {} });
  Object.assign(UboSystem.prototype, { _systemCheck() {} });
  Object.assign(GlUniformGroupSystem.prototype, { _generateUniformsSync: generateUniformsSyncPolyfill });
  Object.assign(GlUboSystem.prototype, { _generateUboSync: generateUboSyncPolyfillSTD40 });
  Object.assign(GpuUboSystem.prototype, { _generateUboSync: generateUboSyncPolyfillWGSL });
  Object.assign(GlShaderSystem.prototype, { _generateShaderSync: generateShaderSyncPolyfill });
  Object.assign(ParticleBuffer.prototype, { generateParticleUpdate: generateParticleUpdatePolyfill });
}
__name(selfInstall, "selfInstall");
selfInstall();
initExtensions();
