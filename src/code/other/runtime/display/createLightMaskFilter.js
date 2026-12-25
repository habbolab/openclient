function createLightMaskFilter(maskTexture) {
  let fragmentSource = `in vec2 vTextureCoord;
uniform sampler2D uTexture;
uniform sampler2D uMaskTexture;
uniform highp vec4 uInputSize;
uniform highp vec4 uOutputFrame;
out vec4 finalColor;
void main() {
  float darkness = texture(uTexture, vTextureCoord).a;
  float light = texture(uMaskTexture, vTextureCoord * uInputSize.xy / uOutputFrame.zw).r;
  finalColor = vec4(0.0, 0.0, 0.0, min(darkness, 1.0 - light));
}`;
  let wgslSource =
    filterVertexWgslSource +
    `@fragment
fn mainFragment(@location(0) uv: vec2<f32>) -> @location(0) vec4<f32> {
  let darkness = textureSample(uTexture, uSampler, uv).a;
  let light = textureSample(uMaskTexture, uSampler, uv * gfu.uInputSize.xy / gfu.uOutputFrame.zw).r;
  return vec4<f32>(0.0, 0.0, 0.0, min(darkness, 1.0 - light));
}`;
  return FilterExport.from({
    gl: { vertex: filterVertexSource, fragment: fragmentSource, name: "habbo-light-mask" },
    gpu: {
      vertex: { source: wgslSource, entryPoint: "mainVertex" },
      fragment: { source: wgslSource, entryPoint: "mainFragment" },
    },
    resources: { uMaskTexture: maskTexture.source },
  });
}
__name(createLightMaskFilter, "createLightMaskFilter");
