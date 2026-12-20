var planeMaskCombineVertexSource = `
in vec2 aPosition;
out vec2 vTextureCoord;
out vec2 vMaskCoord;

uniform vec4 uInputSize;
uniform vec4 uOutputFrame;
uniform vec4 uOutputTexture;
uniform mat3 uMaskMatrix;

vec4 filterVertexPosition(void)
{
    vec2 position = aPosition * uOutputFrame.zw + uOutputFrame.xy;

    position.x = position.x * (2.0 / uOutputTexture.x) - 1.0;
    position.y = position.y * (2.0 * uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;

    return vec4(position, 0.0, 1.0);
}

vec2 filterTextureCoord(void)
{
    return aPosition * (uOutputFrame.zw * uInputSize.zw);
}

vec2 filterMaskCoord(void)
{
    return (uMaskMatrix * vec3(filterTextureCoord(), 1.0)).xy;
}

void main(void)
{
    gl_Position = filterVertexPosition();
    vTextureCoord = filterTextureCoord();
    vMaskCoord = filterMaskCoord();
}
`;
var planeMaskCombineFragmentSource = `
in vec2 vTextureCoord;
in vec2 vMaskCoord;
out vec4 finalColor;

uniform sampler2D uTexture;
uniform sampler2D uMaskTexture;

void main(void)
{
    vec4 plane = texture(uTexture, vTextureCoord);
    vec4 mask = texture(uMaskTexture, vMaskCoord);

    float combinedAlpha = mix(plane.a, min(mask.r, plane.a), mask.a);

    if (plane.a > 0.0)
    {
        finalColor = vec4(plane.rgb * (combinedAlpha / plane.a), combinedAlpha);
    }
    else
    {
        finalColor = vec4(0.0);
    }
}
`;
var planeMaskCombineGpuSource = `
struct GlobalFilterUniforms {
  uInputSize: vec4<f32>,
  uInputPixel: vec4<f32>,
  uInputClamp: vec4<f32>,
  uOutputFrame: vec4<f32>,
  uGlobalFrame: vec4<f32>,
  uOutputTexture: vec4<f32>,
};

@group(0) @binding(0) var<uniform> gfu: GlobalFilterUniforms;
@group(0) @binding(1) var uTexture: texture_2d<f32>;
@group(0) @binding(2) var uSampler: sampler;

struct PlaneMaskCombineUniforms {
  uMaskMatrix: mat3x3<f32>,
};

@group(1) @binding(0) var<uniform> filterUniforms: PlaneMaskCombineUniforms;
@group(1) @binding(1) var uMaskTexture: texture_2d<f32>;
@group(1) @binding(2) var uMaskSampler: sampler;

struct VSOutput {
  @builtin(position) position: vec4<f32>,
  @location(0) uv: vec2<f32>,
  @location(1) maskUv: vec2<f32>
};

fn filterVertexPosition(aPosition: vec2<f32>) -> vec4<f32>
{
    var position = aPosition * gfu.uOutputFrame.zw + gfu.uOutputFrame.xy;

    position.x = position.x * (2.0 / gfu.uOutputTexture.x) - 1.0;
    position.y = position.y * (2.0 * gfu.uOutputTexture.z / gfu.uOutputTexture.y) - gfu.uOutputTexture.z;

    return vec4(position, 0.0, 1.0);
}

fn filterTextureCoord(aPosition: vec2<f32>) -> vec2<f32>
{
    return aPosition * (gfu.uOutputFrame.zw * gfu.uInputSize.zw);
}

fn filterMaskCoord(aPosition: vec2<f32>) -> vec2<f32>
{
    return (filterUniforms.uMaskMatrix * vec3(filterTextureCoord(aPosition), 1.0)).xy;
}

@vertex
fn mainVertex(
  @location(0) aPosition: vec2<f32>
) -> VSOutput {
  return VSOutput(
    filterVertexPosition(aPosition),
    filterTextureCoord(aPosition),
    filterMaskCoord(aPosition)
  );
}

@fragment
fn mainFragment(
  @location(0) uv: vec2<f32>,
  @location(1) maskUv: vec2<f32>
) -> @location(0) vec4<f32> {
    let plane = textureSample(uTexture, uSampler, uv);
    let mask = textureSample(uMaskTexture, uMaskSampler, maskUv);
    let combinedAlpha = mix(plane.a, min(mask.r, plane.a), mask.a);

    if (plane.a > 0.0) {
        return vec4(plane.rgb * (combinedAlpha / plane.a), combinedAlpha);
    }

    return vec4(0.0);
}
`;
var RoomPlaneMaskCombineFilter = class extends FilterExport {
  static {
    __name(this, "RoomPlaneMaskCombineFilter");
  }
  _maskSprite;
  _filterUniforms;
  constructor(maskTexture) {
    let style = maskTexture.style ?? maskTexture.source.style ?? Texture.EMPTY.source.style;
    let uniformGroupExport = new UniformGroupExport({ uMaskMatrix: { value: new Matrix(), type: "mat3x3<f32>" } });
    let glProgram = GlProgramExport.from({
      vertex: planeMaskCombineVertexSource,
      fragment: planeMaskCombineFragmentSource,
      name: "habbo-room-plane-mask-combine-filter",
    });
    let gpuProgram = GpuProgram.from({
      vertex: { source: planeMaskCombineGpuSource, entryPoint: "mainVertex" },
      fragment: { source: planeMaskCombineGpuSource, entryPoint: "mainFragment" },
      name: "habbo-room-plane-mask-combine-filter",
    });
    super({
      glProgram,
      gpuProgram,
      resources: { filterUniforms: uniformGroupExport, uMaskTexture: maskTexture.source, uMaskSampler: style },
    });
    this._filterUniforms = uniformGroupExport;
    this._maskSprite = new Sprite(maskTexture);
    this._maskSprite.renderable = false;
  }
  apply(filterManager, input, output, clearMode) {
    filterManager.calculateSpriteMatrix(this.resources.filterUniforms.uniforms.uMaskMatrix, this._maskSprite);
    this.resources.uMaskTexture = this._maskSprite.texture.source;
    filterManager.applyFilter(this, input, output, clearMode);
  }
  destroy() {
    this._filterUniforms.buffer?.destroy();
    this._maskSprite.destroy();
    super.destroy();
  }
};
