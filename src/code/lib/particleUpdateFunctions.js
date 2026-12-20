var particleUpdateFunctions = {
  aVertex: __name((i, e, t, r, a) => {
    let s = 0;
    let o = 0;
    let d = 0;
    let c = 0;
    for (let f = 0; f < i.length; ++f) {
      let l = i[f];
      let texture = l.texture;
      let scaleX = l.scaleX;
      let scaleY = l.scaleY;
      let anchorX = l.anchorX;
      let anchorY = l.anchorY;
      let trim = texture.trim;
      let orig = texture.orig;
      if (trim) {
        o = trim.x - anchorX * orig.width;
        s = o + trim.width;
        c = trim.y - anchorY * orig.height;
        d = c + trim.height;
      } else {
        s = orig.width * (1 - anchorX);
        o = orig.width * -anchorX;
        d = orig.height * (1 - anchorY);
        c = orig.height * -anchorY;
      }
      e[r] = o * scaleX;
      e[r + 1] = c * scaleY;
      e[r + a] = s * scaleX;
      e[r + a + 1] = c * scaleY;
      e[r + a * 2] = s * scaleX;
      e[r + a * 2 + 1] = d * scaleY;
      e[r + a * 3] = o * scaleX;
      e[r + a * 3 + 1] = d * scaleY;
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
      let rotation = i[s].rotation;
      e[r] = rotation;
      e[r + a] = rotation;
      e[r + a * 2] = rotation;
      e[r + a * 3] = rotation;
      r += a * 4;
    }
  }, "aRotation"),
  aUV: __name((i, e, t, r, a) => {
    for (let s = 0; s < i.length; ++s) {
      let uvs = i[s].texture.uvs;
      e[r] = uvs.x0;
      e[r + 1] = uvs.y0;
      e[r + a] = uvs.x1;
      e[r + a + 1] = uvs.y1;
      e[r + a * 2] = uvs.x2;
      e[r + a * 2 + 1] = uvs.y2;
      e[r + a * 3] = uvs.x3;
      e[r + a * 3 + 1] = uvs.y3;
      r += a * 4;
    }
  }, "aUV"),
  aColor: __name((i, e, t, r, a) => {
    for (let s = 0; s < i.length; ++s) {
      let color = i[s].color;
      t[r] = color;
      t[r + a] = color;
      t[r + a * 2] = color;
      t[r + a * 3] = color;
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
    for (let i = 0; i < t.length; i++) {
      let c = t[i];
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
  let shader = i.shader;
  let s = shader._getProgramData(e.glProgram);
  for (let o in e.groups) {
    let d = e.groups[o];
    for (let c in d.resources) {
      let f = d.resources[c];
      if (f instanceof UniformGroupExport) {
        if (f.ubo) {
          shader.bindUniformBlock(f, e._uniformBindMap[o][c], t.blockIndex++);
        } else {
          shader.updateUniformGroup(f);
        }
      } else if (f instanceof BufferResource) shader.bindUniformBlock(f, e._uniformBindMap[o][c], t.blockIndex++);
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
