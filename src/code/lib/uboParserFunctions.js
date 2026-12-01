var uboParserFunctions = [
  (i, e, t, r, a) => {
    let s = r[i].toArray(true);
    e[t] = s[0];
    e[t + 1] = s[1];
    e[t + 2] = s[2];
    e[t + 4] = s[3];
    e[t + 5] = s[4];
    e[t + 6] = s[5];
    e[t + 8] = s[6];
    e[t + 9] = s[7];
    e[t + 10] = s[8];
  },
  (i, e, t, r, a) => {
    a = r[i];
    e[t] = a.x;
    e[t + 1] = a.y;
    e[t + 2] = a.width;
    e[t + 3] = a.height;
  },
  (i, e, t, r, a) => {
    a = r[i];
    e[t] = a.x;
    e[t + 1] = a.y;
  },
  (i, e, t, r, a) => {
    a = r[i];
    e[t] = a.red;
    e[t + 1] = a.green;
    e[t + 2] = a.blue;
    e[t + 3] = a.alpha;
  },
  (i, e, t, r, a) => {
    a = r[i];
    e[t] = a.red;
    e[t + 1] = a.green;
    e[t + 2] = a.blue;
  },
];
var uboSingleFunctionsWGSL = {
  f32: __name((i, e, t, r, a) => {
    e[t] = a;
  }, "f32"),
  i32: __name((i, e, t, r, a) => {
    e[t] = a;
  }, "i32"),
  "vec2<f32>": __name((i, e, t, r, a) => {
    e[t] = a[0];
    e[t + 1] = a[1];
  }, "vec2<f32>"),
  "vec3<f32>": __name((i, e, t, r, a) => {
    e[t] = a[0];
    e[t + 1] = a[1];
    e[t + 2] = a[2];
  }, "vec3<f32>"),
  "vec4<f32>": __name((i, e, t, r, a) => {
    e[t] = a[0];
    e[t + 1] = a[1];
    e[t + 2] = a[2];
    e[t + 3] = a[3];
  }, "vec4<f32>"),
  "mat2x2<f32>": __name((i, e, t, r, a) => {
    e[t] = a[0];
    e[t + 1] = a[1];
    e[t + 2] = a[2];
    e[t + 3] = a[3];
  }, "mat2x2<f32>"),
  "mat3x3<f32>": __name((i, e, t, r, a) => {
    e[t] = a[0];
    e[t + 1] = a[1];
    e[t + 2] = a[2];
    e[t + 4] = a[3];
    e[t + 5] = a[4];
    e[t + 6] = a[5];
    e[t + 8] = a[6];
    e[t + 9] = a[7];
    e[t + 10] = a[8];
  }, "mat3x3<f32>"),
  "mat4x4<f32>": __name((i, e, t, r, a) => {
    for (let s = 0; s < 16; s++) e[t + s] = a[s];
  }, "mat4x4<f32>"),
  "mat3x2<f32>": __name((i, e, t, r, a) => {
    for (let s = 0; s < 6; s++) e[t + ((s / 3) | 0) * 4 + (s % 3)] = a[s];
  }, "mat3x2<f32>"),
  "mat4x2<f32>": __name((i, e, t, r, a) => {
    for (let s = 0; s < 8; s++) e[t + ((s / 4) | 0) * 4 + (s % 4)] = a[s];
  }, "mat4x2<f32>"),
  "mat2x3<f32>": __name((i, e, t, r, a) => {
    for (let s = 0; s < 6; s++) e[t + ((s / 2) | 0) * 4 + (s % 2)] = a[s];
  }, "mat2x3<f32>"),
  "mat4x3<f32>": __name((i, e, t, r, a) => {
    for (let s = 0; s < 12; s++) e[t + ((s / 4) | 0) * 4 + (s % 4)] = a[s];
  }, "mat4x3<f32>"),
  "mat2x4<f32>": __name((i, e, t, r, a) => {
    for (let s = 0; s < 8; s++) e[t + ((s / 2) | 0) * 4 + (s % 2)] = a[s];
  }, "mat2x4<f32>"),
  "mat3x4<f32>": __name((i, e, t, r, a) => {
    for (let s = 0; s < 12; s++) e[t + ((s / 3) | 0) * 4 + (s % 3)] = a[s];
  }, "mat3x4<f32>"),
};
var uboSingleFunctionsSTD40 = {
  f32: __name((i, e, t, r, a) => {
    e[t] = a;
  }, "f32"),
  i32: __name((i, e, t, r, a) => {
    e[t] = a;
  }, "i32"),
  "vec2<f32>": __name((i, e, t, r, a) => {
    e[t] = a[0];
    e[t + 1] = a[1];
  }, "vec2<f32>"),
  "vec3<f32>": __name((i, e, t, r, a) => {
    e[t] = a[0];
    e[t + 1] = a[1];
    e[t + 2] = a[2];
  }, "vec3<f32>"),
  "vec4<f32>": __name((i, e, t, r, a) => {
    e[t] = a[0];
    e[t + 1] = a[1];
    e[t + 2] = a[2];
    e[t + 3] = a[3];
  }, "vec4<f32>"),
  "mat2x2<f32>": __name((i, e, t, r, a) => {
    e[t] = a[0];
    e[t + 1] = a[1];
    e[t + 4] = a[2];
    e[t + 5] = a[3];
  }, "mat2x2<f32>"),
  "mat3x3<f32>": __name((i, e, t, r, a) => {
    e[t] = a[0];
    e[t + 1] = a[1];
    e[t + 2] = a[2];
    e[t + 4] = a[3];
    e[t + 5] = a[4];
    e[t + 6] = a[5];
    e[t + 8] = a[6];
    e[t + 9] = a[7];
    e[t + 10] = a[8];
  }, "mat3x3<f32>"),
  "mat4x4<f32>": __name((i, e, t, r, a) => {
    for (let s = 0; s < 16; s++) e[t + s] = a[s];
  }, "mat4x4<f32>"),
  "mat3x2<f32>": __name((i, e, t, r, a) => {
    for (let s = 0; s < 6; s++) e[t + ((s / 3) | 0) * 4 + (s % 3)] = a[s];
  }, "mat3x2<f32>"),
  "mat4x2<f32>": __name((i, e, t, r, a) => {
    for (let s = 0; s < 8; s++) e[t + ((s / 4) | 0) * 4 + (s % 4)] = a[s];
  }, "mat4x2<f32>"),
  "mat2x3<f32>": __name((i, e, t, r, a) => {
    for (let s = 0; s < 6; s++) e[t + ((s / 2) | 0) * 4 + (s % 2)] = a[s];
  }, "mat2x3<f32>"),
  "mat4x3<f32>": __name((i, e, t, r, a) => {
    for (let s = 0; s < 12; s++) e[t + ((s / 4) | 0) * 4 + (s % 4)] = a[s];
  }, "mat4x3<f32>"),
  "mat2x4<f32>": __name((i, e, t, r, a) => {
    for (let s = 0; s < 8; s++) e[t + ((s / 2) | 0) * 4 + (s % 2)] = a[s];
  }, "mat2x4<f32>"),
  "mat3x4<f32>": __name((i, e, t, r, a) => {
    for (let s = 0; s < 12; s++) e[t + ((s / 3) | 0) * 4 + (s % 3)] = a[s];
  }, "mat3x4<f32>"),
};
function generateUboSyncPolyfillSTD40(i) {
  return generateUboSyncPolyfill(i, uboSingleFunctionsSTD40, (e) => {
    let t = Math.max(wgslToStd40Size[e.data.type] / 16, 1);
    let r = e.data.value.length / e.data.size;
    let a = (4 - (r % 4)) % 4;
    return (s, o, d, c, f) => {
      let l = 0;
      for (let b = 0; b < e.data.size * t; b++) {
        for (let _ = 0; _ < r; _++) o[d++] = f[l++];
        d += a;
      }
    };
  });
}
__name(generateUboSyncPolyfillSTD40, "generateUboSyncPolyfillSTD40");
function generateUboSyncPolyfillWGSL(i) {
  return generateUboSyncPolyfill(i, uboSingleFunctionsWGSL, (e) => {
    let { size: t, align: r } = wgslAlignSizeData[e.data.type];
    let a = (Math.max(t, r) - t) / 4;
    return (s, o, d, c, f) => {
      let l = 0;
      for (let b = 0; b < e.data.size; b++) {
        for (let _ = 0; _ < t / 4; _++) o[d++] = f[l++];
        d += a;
      }
    };
  });
}
__name(generateUboSyncPolyfillWGSL, "generateUboSyncPolyfillWGSL");
function generateUboSyncPolyfill(i, e, t) {
  let r = {};
  for (let a in i) {
    let s = i[a];
    let o = s.data;
    let d = false;
    r[o.name] = { offset: s.offset / 4, func: null };
    for (let c = 0; c < uniformParsers.length; c++) {
      let f = uniformParsers[c];
      if (o.type === f.type && f.test(o)) {
        r[o.name].func = uboParserFunctions[c];
        d = true;
        break;
      }
    }
    if (!d) {
      if (o.size === 1) {
        r[o.name].func = e[o.type];
      } else {
        r[o.name].func = t(s);
      }
    }
  }
  return (a, s, o, d) => {
    for (let c in r) r[c].func(c, s, d + r[c].offset, a, a[c]);
  };
}
__name(generateUboSyncPolyfill, "generateUboSyncPolyfill");
initUniformParsers();
