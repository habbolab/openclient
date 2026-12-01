var tilingSpriteGpuProgram;
var tilingSpriteGlProgram;
var TilingSpriteShader = class extends Shader {
  static {
    __name(this, "TilingSpriteShader");
  }
  constructor() {
    tilingSpriteGpuProgram ??
      (tilingSpriteGpuProgram = compileHighShaderGpuProgram({
        name: "tiling-sprite-shader",
        bits: [localUniformBit, tilingBit, roundPixelsBit],
      }));
    tilingSpriteGlProgram ??
      (tilingSpriteGlProgram = compileHighShaderGlProgram({
        name: "tiling-sprite-shader",
        bits: [localUniformBitGl, tilingBitGl, roundPixelsBitGl],
      }));
    let e = new UniformGroupExport({
      uMapCoord: { value: new Matrix(), type: "mat3x3<f32>" },
      uClampFrame: { value: new Float32Array([0, 0, 1, 1]), type: "vec4<f32>" },
      uClampOffset: { value: new Float32Array([0, 0]), type: "vec2<f32>" },
      uTextureTransform: { value: new Matrix(), type: "mat3x3<f32>" },
      uSizeAnchor: { value: new Float32Array([100, 100, 0.5, 0.5]), type: "vec4<f32>" },
    });
    super({
      glProgram: tilingSpriteGlProgram,
      gpuProgram: tilingSpriteGpuProgram,
      resources: {
        localUniforms: new UniformGroupExport({
          uTransformMatrix: { value: new Matrix(), type: "mat3x3<f32>" },
          uColor: { value: new Float32Array([1, 1, 1, 1]), type: "vec4<f32>" },
          uRound: { value: 0, type: "f32" },
        }),
        tilingUniforms: e,
        uTexture: Texture.EMPTY.source,
        uSampler: Texture.EMPTY.source.style,
      },
    });
  }
  updateUniforms(e, t, r, a, s, o) {
    let d = this.resources.tilingUniforms;
    let c = o.width;
    let f = o.height;
    let l = o.textureMatrix;
    let b = d.uniforms.uTextureTransform;
    b.set((r.a * c) / e, (r.b * c) / t, (r.c * f) / e, (r.d * f) / t, r.tx / e, r.ty / t);
    b.invert();
    d.uniforms.uMapCoord = l.mapCoord;
    d.uniforms.uClampFrame = l.uClampFrame;
    d.uniforms.uClampOffset = l.uClampOffset;
    d.uniforms.uTextureTransform = b;
    d.uniforms.uSizeAnchor[0] = e;
    d.uniforms.uSizeAnchor[1] = t;
    d.uniforms.uSizeAnchor[2] = a;
    d.uniforms.uSizeAnchor[3] = s;
    if (o) {
      this.resources.uTexture = o.source;
      this.resources.uSampler = o.source.style;
    }
  }
};
