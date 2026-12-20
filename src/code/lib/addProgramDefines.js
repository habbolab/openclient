function addProgramDefines(source, isWebGl2, isFragment) {
  return isWebGl2
    ? source
    : isFragment
      ? ((source = source.replace("out vec4 finalColor;", "")),
        `

        #ifdef GL_ES // This checks if it is WebGL1
        #define in varying
        #define finalColor gl_FragColor
        #define texture texture2D
        #endif
        ${source}
        `)
      : `

        #ifdef GL_ES // This checks if it is WebGL1
        #define in attribute
        #define out varying
        #endif
        ${source}
        `;
}
var initAddProgramDefines = __esm(() => {
  "use strict";

  __name(addProgramDefines, "addProgramDefines");
});
