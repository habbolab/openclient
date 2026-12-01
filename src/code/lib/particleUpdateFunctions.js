var particleUpdateFunctions = {
  aVertex: __name((i, e, t, r, a) => {
    let s = 0;
    let o = 0;
    let d = 0;
    let c = 0;
    for (let f = 0; f < i.length; ++f) {
      let l = i[f];
      let b = l.texture;
      let _ = l.scaleX;
      let u = l.scaleY;
      let p = l.anchorX;
      let m = l.anchorY;
      let v = b.trim;
      let w = b.orig;
      if (v) {
        o = v.x - p * w.width;
        s = o + v.width;
        c = v.y - m * w.height;
        d = c + v.height;
      } else {
        s = w.width * (1 - p);
        o = w.width * -p;
        d = w.height * (1 - m);
        c = w.height * -m;
      }
      e[r] = o * _;
      e[r + 1] = c * u;
      e[r + a] = s * _;
      e[r + a + 1] = c * u;
      e[r + a * 2] = s * _;
      e[r + a * 2 + 1] = d * u;
      e[r + a * 3] = o * _;
      e[r + a * 3 + 1] = d * u;
      r += a * 4;
    }
  }, "aVertex"),
  aPosition: __name((i, e, t, r, a) => {
    for (let s = 0; s < i.length; ++s) {
      let o = i[s];
      let d = o.x;
      let c = o.y;
      e[r] = d;
      e[r + 1] = c;
      e[r + a] = d;
      e[r + a + 1] = c;
      e[r + a * 2] = d;
      e[r + a * 2 + 1] = c;
      e[r + a * 3] = d;
      e[r + a * 3 + 1] = c;
      r += a * 4;
    }
  }, "aPosition"),
  aRotation: __name((i, e, t, r, a) => {
    for (let s = 0; s < i.length; ++s) {
      let o = i[s].rotation;
      e[r] = o;
      e[r + a] = o;
      e[r + a * 2] = o;
      e[r + a * 3] = o;
      r += a * 4;
    }
  }, "aRotation"),
  aUV: __name((i, e, t, r, a) => {
    for (let s = 0; s < i.length; ++s) {
      let o = i[s].texture.uvs;
      e[r] = o.x0;
      e[r + 1] = o.y0;
      e[r + a] = o.x1;
      e[r + a + 1] = o.y1;
      e[r + a * 2] = o.x2;
      e[r + a * 2 + 1] = o.y2;
      e[r + a * 3] = o.x3;
      e[r + a * 3 + 1] = o.y3;
      r += a * 4;
    }
  }, "aUV"),
  aColor: __name((i, e, t, r, a) => {
    for (let s = 0; s < i.length; ++s) {
      let o = i[s].color;
      t[r] = o;
      t[r + a] = o;
      t[r + a * 2] = o;
      t[r + a * 3] = o;
      r += a * 4;
    }
  }, "aColor"),
};
function generateParticleUpdatePolyfill(i) {
  let e = Object.values(i);
  let t = e.filter((a) => a.dynamic);
  let r = e.filter((a) => !a.dynamic);
  return { dynamicUpdate: generatePolyfillUpdateFunction(t), staticUpdate: generatePolyfillUpdateFunction(r) };
}
__name(generateParticleUpdatePolyfill, "generateParticleUpdatePolyfill");
function generatePolyfillUpdateFunction(i) {
  let e = 0;
  let t = [];
  for (let r = 0; r < i.length; r++) {
    let a = i[r];
    let s = getAttributeInfoFromFormat(a.format).stride / 4;
    e += s;
    t.push({ stride: s, updateFunction: a.updateFunction || particleUpdateFunctions[a.attributeName] });
  }
  return (r, a, s) => {
    let o = 0;
    for (let d = 0; d < t.length; d++) {
      let c = t[d];
      c.updateFunction(r, a, s, o, e);
      o += c.stride;
    }
  };
}
__name(generatePolyfillUpdateFunction, "generateUpdateFunction");
initBufferResource();
initUniformGroup();
initTextureSource();
initTextureStyle();
initTextureView();
function generateShaderSyncPolyfill() {
  return syncShader;
}
__name(generateShaderSyncPolyfill, "generateShaderSyncPolyfill");
function syncShader(i, e, t) {
  let r = i.gl;
  let a = i.shader;
  let s = a._getProgramData(e.glProgram);
  for (let o in e.groups) {
    let d = e.groups[o];
    for (let c in d.resources) {
      let f = d.resources[c];
      if (f instanceof UniformGroupExport) {
        if (f.ubo) {
          a.bindUniformBlock(f, e._uniformBindMap[o][c], t.blockIndex++);
        } else {
          a.updateUniformGroup(f);
        }
      } else if (f instanceof BufferResource) a.bindUniformBlock(f, e._uniformBindMap[o][c], t.blockIndex++);
      else if (f instanceof TextureSourceRef || f instanceof TextureView) {
        i.texture.bind(f, t.textureCount);
        let l = e._uniformBindMap[o][c];
        let b = s.uniformData[l];
        if (b) {
          if (b.value !== t.textureCount) {
            r.uniform1i(b.location, t.textureCount);
          }
          t.textureCount++;
        }
      } else f instanceof PixiTextureStyle;
    }
  }
}
__name(syncShader, "syncShader");
initCreateUboElementsSTD40();
initCreateUboElementsWGSL();
initUniformParsers();
