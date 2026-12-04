/* Xenon — la planète en 3D temps réel (WebGL).
   Les textures viennent du modèle Blender « planète.blend » (Red Guardian, matériau Material.009) :
   couleur de surface et veines de lave, transférées en carte du monde 2048 × 1024 avec Cycles.
   Ici, chaque pixel du disque calcule sa position sur la sphère : la planète reste nette
   à toutes les tailles et tourne vraiment sur son axe (vers la gauche), axe incliné comme la Terre.
   Sans WebGL, l'image fixe d'origine reste affichée. */
(() => {
  "use strict";

  const SOMMETS = `
    attribute vec2 a_pos;
    varying vec2 v_p;
    void main() { v_p = a_pos; gl_Position = vec4(a_pos, 0.0, 1.0); }`;

  const FRAGMENTS = `
    precision highp float;
    varying vec2 v_p;
    uniform sampler2D u_surface;
    uniform sampler2D u_lave;
    uniform float u_angle;   // rotation autour de l'axe (radians)
    uniform float u_pixel;   // taille d'un pixel dans le repère [-1, 1]
    const float R = 0.917;   // rayon du disque (le reste : halo d'atmosphère)
    const float INCLINAISON = 0.33; // ≈ 19° : axe incliné, comme la Terre
    const float PI = 3.14159265;

    vec3 lin(vec3 c) { return pow(c, vec3(2.2)); }

    void main() {
      vec2 p = v_p / R;
      float d = length(p);
      // Halo rouge discret autour du disque
      float halo = exp(-max(d - 1.0, 0.0) * 28.0) * smoothstep(1.0 - u_pixel / R, 1.0 + u_pixel / R, d);
      if (d > 1.0 + 2.0 * u_pixel / R) {
        float a = halo * 0.28;
        gl_FragColor = vec4(vec3(0.62, 0.08, 0.16) * a, a);
        return;
      }
      vec3 n = vec3(p, sqrt(max(0.0, 1.0 - dot(p, p))));
      // Repère de la planète : on annule l'inclinaison de l'axe (rotation dans le plan de l'écran)
      float c = cos(INCLINAISON), s = sin(INCLINAISON);
      vec3 q = vec3(c * n.x + s * n.y, -s * n.x + c * n.y, n.z);
      float lat = asin(clamp(q.y, -1.0, 1.0));
      float lon = atan(q.x, q.z) + u_angle; // l'angle augmente : la surface file vers la gauche
      vec2 uv = vec2(fract(lon / (2.0 * PI) + 0.5), 0.5 - lat / PI);

      vec3 albedo = lin(texture2D(u_surface, uv).rgb);
      vec3 lave = lin(texture2D(u_lave, uv).rgb);

      // Lumières reprises de la scène Blender : étoile clé en haut à gauche, contre-jour froid, remplissage faible
      vec3 L = normalize(vec3(-0.55, 0.62, 0.56));
      float diff = max(dot(n, L), 0.0);
      float enveloppe = pow(diff * 0.85 + 0.15, 1.2);
      float rim = pow(1.0 - n.z, 3.0);
      vec3 couleur = albedo * (0.16 + 1.35 * enveloppe);
      couleur += lave * (1.6 + 2.2 * enveloppe);                 // la lave brille, même dans l'ombre
      couleur *= 1.0 - 0.6 * pow(1.0 - n.z, 2.5);                // assombrit le limbe (volume)
      couleur += vec3(0.75, 0.16, 0.30) * rim * 0.10 * (0.3 + diff); // fin liseré de contre-jour
      couleur = pow(couleur, vec3(1.0 / 2.2));

      float bord = 1.0 - smoothstep(1.0 - u_pixel / R, 1.0 + u_pixel / R, d);
      float a = max(bord, halo * 0.28);
      vec3 rgb = mix(vec3(0.62, 0.08, 0.16) * 0.28, couleur, bord);
      gl_FragColor = vec4(rgb * a, a);
    }`;

  function charger(src) {
    return new Promise((ok, ko) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => ok(img);
      img.onerror = ko;
      img.src = src;
    });
  }

  /**
   * Crée la planète 3D. Renvoie une promesse : { canvas, dessiner(angle), taille(px) } ou null sans WebGL.
   */
  window.XenonPlanete3D = async function creer({ surface, lave, taille }) {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) return null;

    const compiler = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      return sh;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, compiler(gl.VERTEX_SHADER, SOMMETS));
    gl.attachShader(prog, compiler(gl.FRAGMENT_SHADER, FRAGMENTS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);

    const tampon = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, tampon);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const [imgSurface, imgLave] = await Promise.all([charger(surface), charger(lave)]);
    const texture = (img, unite) => {
      const tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unite);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    };
    texture(imgSurface, 0);
    texture(imgLave, 1);
    gl.uniform1i(gl.getUniformLocation(prog, "u_surface"), 0);
    gl.uniform1i(gl.getUniformLocation(prog, "u_lave"), 1);
    const uAngle = gl.getUniformLocation(prog, "u_angle");
    const uPixel = gl.getUniformLocation(prog, "u_pixel");

    let cote = 0;
    function regler(px) {
      const n = Math.max(256, Math.min(2048, Math.round(px)));
      if (Math.abs(n - cote) < 64) return;
      cote = n;
      canvas.width = canvas.height = n;
      gl.viewport(0, 0, n, n);
      gl.uniform1f(uPixel, 2 / n);
    }
    regler(taille);

    return {
      canvas,
      taille: regler,
      dessiner(angle) {
        gl.uniform1f(uAngle, angle);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      },
    };
  };
})();
