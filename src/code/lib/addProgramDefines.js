function addProgramDefines(i, e, t) {
  return e
    ? i
    : t
      ? ((i = i.replace("out vec4 finalColor;", "")),
        `

        #ifdef GL_ES // This checks if it is WebGL1
        #define in varying
        #define finalColor gl_FragColor
        #define texture texture2D
        #endif
        ${i}
        `)
      : `

        #ifdef GL_ES // This checks if it is WebGL1
        #define in attribute
        #define out varying
        #endif
        ${i}
        `;
}
var initAddProgramDefines = __esm(() => {
  "use strict";

  __name(addProgramDefines, "addProgramDefines");
});
