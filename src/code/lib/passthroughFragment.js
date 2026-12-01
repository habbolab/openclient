var passthroughFragment;
var initPassthroughFragment = __esm(() => {
  "use strict";

  passthroughFragment = `in vec2 vTextureCoord;
out vec4 finalColor;
uniform sampler2D uTexture;
void main() {
    finalColor = texture(uTexture, vTextureCoord);
}
`;
});
