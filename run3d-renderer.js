'use strict';

function vec3Sub(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function vec3Cross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0]
  ];
}

function vec3Dot(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function vec3Normalize(value) {
  const length = Math.hypot(value[0], value[1], value[2]) || 1;
  return [value[0] / length, value[1] / length, value[2] / length];
}

function mat4Identity() {
  return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
}

function mat4Multiply(a, b) {
  const out = new Float32Array(16);
  for (let column = 0; column < 4; column += 1) {
    for (let row = 0; row < 4; row += 1) {
      out[column * 4 + row] =
        a[row] * b[column * 4]
        + a[4 + row] * b[column * 4 + 1]
        + a[8 + row] * b[column * 4 + 2]
        + a[12 + row] * b[column * 4 + 3];
    }
  }
  return out;
}

function mat4Perspective(fov, aspect, near, far) {
  const f = 1 / Math.tan(fov / 2);
  const nf = 1 / (near - far);
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0
  ]);
}

function mat4LookAt(eye, center, up) {
  const z = vec3Normalize(vec3Sub(eye, center));
  const x = vec3Normalize(vec3Cross(up, z));
  const y = vec3Cross(z, x);
  return new Float32Array([
    x[0], y[0], z[0], 0,
    x[1], y[1], z[1], 0,
    x[2], y[2], z[2], 0,
    -vec3Dot(x, eye), -vec3Dot(y, eye), -vec3Dot(z, eye), 1
  ]);
}

function mat4Translate(x, y, z) {
  const matrix = mat4Identity();
  matrix[12] = x;
  matrix[13] = y;
  matrix[14] = z;
  return matrix;
}

function mat4Scale(x, y, z) {
  const matrix = mat4Identity();
  matrix[0] = x;
  matrix[5] = y;
  matrix[10] = z;
  return matrix;
}

function mat4RotateX(angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const matrix = mat4Identity();
  matrix[5] = c;
  matrix[6] = s;
  matrix[9] = -s;
  matrix[10] = c;
  return matrix;
}

function mat4RotateY(angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const matrix = mat4Identity();
  matrix[0] = c;
  matrix[2] = -s;
  matrix[8] = s;
  matrix[10] = c;
  return matrix;
}

function mat4RotateZ(angle) {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const matrix = mat4Identity();
  matrix[0] = c;
  matrix[1] = s;
  matrix[4] = -s;
  matrix[5] = c;
  return matrix;
}

function mat4Model(x, y, z, sx, sy, sz, ry = 0, rx = 0, rz = 0) {
  let matrix = mat4Translate(x, y, z);
  matrix = mat4Multiply(matrix, mat4RotateY(ry));
  matrix = mat4Multiply(matrix, mat4RotateX(rx));
  matrix = mat4Multiply(matrix, mat4RotateZ(rz));
  matrix = mat4Multiply(matrix, mat4Scale(sx, sy, sz));
  return matrix;
}

const run3dSceneVertex = `
  attribute vec3 aPosition;
  attribute vec3 aNormal;
  uniform mat4 uModel;
  uniform mat4 uView;
  uniform mat4 uProjection;
  varying vec3 vNormal;
  varying vec3 vWorld;
  void main() {
    vec4 world = uModel * vec4(aPosition, 1.0);
    vWorld = world.xyz;
    vNormal = normalize(
      uModel[0].xyz * aNormal.x +
      uModel[1].xyz * aNormal.y +
      uModel[2].xyz * aNormal.z
    );
    gl_Position = uProjection * uView * world;
  }
`;

const run3dSceneFragment = `
  precision mediump float;
  uniform vec3 uColor;
  uniform vec3 uCamera;
  uniform vec3 uLightDir;
  uniform float uAlpha;
  uniform float uEmissive;
  varying vec3 vNormal;
  varying vec3 vWorld;
  void main() {
    vec3 normal = normalize(vNormal);
    float diffuse = max(dot(normal, normalize(uLightDir)), 0.0);
    vec3 color = uColor * (0.35 + 0.65 * diffuse) + uColor * uEmissive;
    float fog = smoothstep(45.0, 150.0, distance(vWorld, uCamera));
    color = mix(color, vec3(0.02, 0.03, 0.08), fog * 0.65);
    gl_FragColor = vec4(color, uAlpha);
  }
`;

const run3dTerrainVertex = `
  attribute vec2 aPosition;
  uniform mat4 uView;
  uniform mat4 uProjection;
  uniform float uScroll;
  varying vec3 vNormal;
  varying vec3 vWorld;
  varying float vHeight;
  float landscapeHeight(vec2 point) {
    float side = smoothstep(4.0, 14.0, abs(point.x));
    float hills = sin(point.x * 0.18) * 0.8
      + cos(point.y * 0.11) * 1.0
      + sin((point.x + point.y) * 0.08) * 0.5;
    return side * hills;
  }
  void main() {
    vec2 point = vec2(aPosition.x, aPosition.y + uScroll);
    float height = landscapeHeight(point);
    float heightX = landscapeHeight(point + vec2(0.4, 0.0));
    float heightZ = landscapeHeight(point + vec2(0.0, 0.4));
    vNormal = normalize(vec3(height - heightX, 0.4, height - heightZ));
    vHeight = height;
    vec4 world = vec4(point.x, height, point.y, 1.0);
    vWorld = world.xyz;
    gl_Position = uProjection * uView * world;
  }
`;

const run3dTerrainFragment = `
  precision mediump float;
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform vec3 uCamera;
  varying vec3 vNormal;
  varying vec3 vWorld;
  varying float vHeight;
  void main() {
    vec3 normal = normalize(vNormal);
    float diffuse = max(dot(normal, normalize(vec3(0.4, 0.8, 0.3))), 0.0);
    vec3 color = mix(uColorA, uColorB, smoothstep(-1.0, 2.0, vHeight));
    color *= 0.45 + 0.55 * diffuse;
    float fog = smoothstep(45.0, 150.0, distance(vWorld, uCamera));
    color = mix(color, vec3(0.02, 0.03, 0.08), fog * 0.65);
    gl_FragColor = vec4(color, 1.0);
  }
`;

const run3dPostVertex = `
  attribute vec2 aPosition;
  varying vec2 vUV;
  void main() {
    vUV = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const run3dPostFragment = `
  precision mediump float;
  uniform sampler2D uScene;
  uniform vec2 uResolution;
  uniform float uTime;
  varying vec2 vUV;
  void main() {
    vec2 uv = vUV;
    vec2 centered = uv - 0.5;
    float aberration = 0.0012 + 0.002 * length(centered);
    vec3 color;
    color.r = texture2D(uScene, uv + vec2(aberration, 0.0)).r;
    color.g = texture2D(uScene, uv).g;
    color.b = texture2D(uScene, uv - vec2(aberration, 0.0)).b;
    vec2 pixel = 1.0 / uResolution;
    vec3 bloom = texture2D(uScene, uv + vec2(pixel.x * 4.0, 0.0)).rgb;
    bloom += texture2D(uScene, uv - vec2(pixel.x * 4.0, 0.0)).rgb;
    bloom += texture2D(uScene, uv + vec2(0.0, pixel.y * 4.0)).rgb;
    bloom += texture2D(uScene, uv - vec2(0.0, pixel.y * 4.0)).rgb;
    bloom *= 0.25;
    float brightness = max(max(bloom.r, bloom.g), bloom.b);
    color += bloom * smoothstep(0.45, 1.0, brightness) * 0.45;
    color = pow(color, vec3(0.92));
    color *= vec3(1.05, 1.0, 1.08);
    float vignette = smoothstep(0.85, 0.25, length(centered));
    color *= mix(0.65, 1.0, vignette);
    float scanline = 0.97 + 0.03 * sin(uv.y * uResolution.y * 3.14159);
    color *= scanline;
    float grain = fract(sin(dot(uv + vec2(uTime * 0.01), vec2(12.9898, 78.233))) * 43758.5453);
    color += (grain - 0.5) * 0.025;
    gl_FragColor = vec4(color, 1.0);
  }
`;

function compileRun3DShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const message = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(message || 'Erreur de compilation WebGL');
  }
  return shader;
}

function createRun3DProgram(gl, vertexSource, fragmentSource) {
  const vertex = compileRun3DShader(gl, gl.VERTEX_SHADER, vertexSource);
  const fragment = compileRun3DShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const message = gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw new Error(message || 'Erreur de liaison WebGL');
  }
  return program;
}

function createRun3DMesh(gl, positions, normals, indices) {
  const positionBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
  const normalBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, normalBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(normals), gl.STATIC_DRAW);
  const indexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
  return { positionBuffer, normalBuffer, indexBuffer, count: indices.length };
}

function createRun3DCube(gl) {
  const positions = [];
  const normals = [];
  const indices = [];
  const faces = [
    { normal: [0, 0, 1], vertices: [[-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, 0.5, 0.5], [-0.5, 0.5, 0.5]] },
    { normal: [0, 0, -1], vertices: [[0.5, -0.5, -0.5], [-0.5, -0.5, -0.5], [-0.5, 0.5, -0.5], [0.5, 0.5, -0.5]] },
    { normal: [-1, 0, 0], vertices: [[-0.5, -0.5, -0.5], [-0.5, -0.5, 0.5], [-0.5, 0.5, 0.5], [-0.5, 0.5, -0.5]] },
    { normal: [1, 0, 0], vertices: [[0.5, -0.5, 0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [0.5, 0.5, 0.5]] },
    { normal: [0, 1, 0], vertices: [[-0.5, 0.5, 0.5], [0.5, 0.5, 0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5]] },
    { normal: [0, -1, 0], vertices: [[-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, -0.5, 0.5], [-0.5, -0.5, 0.5]] }
  ];
  faces.forEach(face => {
    const offset = positions.length / 3;
    face.vertices.forEach(vertex => {
      positions.push(...vertex);
      normals.push(...face.normal);
    });
    indices.push(offset, offset + 1, offset + 2, offset, offset + 2, offset + 3);
  });
  return createRun3DMesh(gl, positions, normals, indices);
}

function createRun3DOctahedron(gl) {
  const vertices = [
    [0, 1, 0],
    [0, -1, 0],
    [1, 0, 0],
    [0, 0, 1],
    [-1, 0, 0],
    [0, 0, -1]
  ];
  const faces = [
    [0, 2, 3],
    [0, 3, 4],
    [0, 4, 5],
    [0, 5, 2],
    [1, 3, 2],
    [1, 4, 3],
    [1, 5, 4],
    [1, 2, 5]
  ];
  const positions = [];
  const normals = [];
  const indices = [];
  faces.forEach(face => {
    const a = vertices[face[0]];
    const b = vertices[face[1]];
    const c = vertices[face[2]];
    const normal = vec3Normalize(vec3Cross(vec3Sub(b, a), vec3Sub(c, a)));
    const offset = positions.length / 3;
    [a, b, c].forEach(vertex => {
      positions.push(...vertex);
      normals.push(...normal);
    });
    indices.push(offset, offset + 1, offset + 2);
  });
  return createRun3DMesh(gl, positions, normals, indices);
}

function createRun3DTerrain(gl) {
  const positions = [];
  const indices = [];
  const xs = [];
  const zs = [];
  for (let x = -80; x <= 80; x += 4) xs.push(x);
  for (let z = -160; z <= 20; z += 4) zs.push(z);
  for (const z of zs) {
    for (const x of xs) positions.push(x, z);
  }
  for (let row = 0; row < zs.length - 1; row += 1) {
    for (let column = 0; column < xs.length - 1; column += 1) {
      const a = row * xs.length + column;
      const b = a + 1;
      const c = a + xs.length;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }
  const positionBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);
  const indexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
  return { positionBuffer, indexBuffer, count: indices.length };
}

function createRun3DRenderer(gl, canvas) {
  const sceneProgram = createRun3DProgram(gl, run3dSceneVertex, run3dSceneFragment);
  const terrainProgram = createRun3DProgram(gl, run3dTerrainVertex, run3dTerrainFragment);
  const postProgram = createRun3DProgram(gl, run3dPostVertex, run3dPostFragment);
  const scene = {
    position: gl.getAttribLocation(sceneProgram, 'aPosition'),
    normal: gl.getAttribLocation(sceneProgram, 'aNormal'),
    model: gl.getUniformLocation(sceneProgram, 'uModel'),
    view: gl.getUniformLocation(sceneProgram, 'uView'),
    projection: gl.getUniformLocation(sceneProgram, 'uProjection'),
    color: gl.getUniformLocation(sceneProgram, 'uColor'),
    camera: gl.getUniformLocation(sceneProgram, 'uCamera'),
    light: gl.getUniformLocation(sceneProgram, 'uLightDir'),
    alpha: gl.getUniformLocation(sceneProgram, 'uAlpha'),
    emissive: gl.getUniformLocation(sceneProgram, 'uEmissive')
  };
  const terrain = {
    position: gl.getAttribLocation(terrainProgram, 'aPosition'),
    view: gl.getUniformLocation(terrainProgram, 'uView'),
    projection: gl.getUniformLocation(terrainProgram, 'uProjection'),
    scroll: gl.getUniformLocation(terrainProgram, 'uScroll'),
    colorA: gl.getUniformLocation(terrainProgram, 'uColorA'),
    colorB: gl.getUniformLocation(terrainProgram, 'uColorB'),
    camera: gl.getUniformLocation(terrainProgram, 'uCamera')
  };
  const post = {
    position: gl.getAttribLocation(postProgram, 'aPosition'),
    scene: gl.getUniformLocation(postProgram, 'uScene'),
    resolution: gl.getUniformLocation(postProgram, 'uResolution'),
    time: gl.getUniformLocation(postProgram, 'uTime')
  };
  const cube = createRun3DCube(gl);
  const octahedron = createRun3DOctahedron(gl);
  const terrainMesh = createRun3DTerrain(gl);
  const quadBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const framebuffer = gl.createFramebuffer();
  const texture = gl.createTexture();
  const depthBuffer = gl.createRenderbuffer();
  let framebufferWidth = 0;
  let framebufferHeight = 0;
  const reflection = mat4Scale(1, -1, 1);

  function setupFramebuffer(width, height) {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    gl.bindRenderbuffer(gl.RENDERBUFFER, depthBuffer);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, width, height);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depthBuffer);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    framebufferWidth = width;
    framebufferHeight = height;
  }

  function resizeIfNeeded() {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.floor((canvas.clientWidth || 960) * ratio));
    const height = Math.max(1, Math.floor((canvas.clientHeight || 540) * ratio));
    if (canvas.width !== width || canvas.height !== height || framebufferWidth !== width || framebufferHeight !== height) {
      canvas.width = width;
      canvas.height = height;
      setupFramebuffer(width, height);
    }
  }

  function drawMesh(mesh, model, color, alpha = 1, emissive = 0) {
    gl.uniformMatrix4fv(scene.model, false, model);
    gl.uniform3fv(scene.color, color);
    gl.uniform1f(scene.alpha, alpha);
    gl.uniform1f(scene.emissive, emissive);
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.positionBuffer);
    gl.vertexAttribPointer(scene.position, 3, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(scene.position);
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.normalBuffer);
    gl.vertexAttribPointer(scene.normal, 3, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(scene.normal);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, mesh.indexBuffer);
    gl.drawElements(gl.TRIANGLES, mesh.count, gl.UNSIGNED_SHORT, 0);
  }

  function drawPlayerModel(playerState, rotation, reflected, alpha) {
    const base = mat4Model(
      playerState.x,
      playerState.y,
      playerState.z || 0,
      1,
      1,
      1,
      rotation,
      0,
      playerState.tilt || 0
    );
    const parts = [
      { offset: [0, 0.9, 0], scale: [0.7, 0.9, 0.45], color: [0.05, 0.55, 0.75] },
      { offset: [0, 1.55, 0], scale: [0.55, 0.5, 0.5], color: [0.45, 0.85, 1.0] },
      { offset: [-0.45, 0.9, 0], scale: [0.18, 0.7, 0.18], color: [0.05, 0.45, 0.65] },
      { offset: [0.45, 0.9, 0], scale: [0.18, 0.7, 0.18], color: [0.05, 0.45, 0.65] },
      { offset: [-0.2, 0.25, 0], scale: [0.22, 0.5, 0.25], color: [0.03, 0.3, 0.5] },
      { offset: [0.2, 0.25, 0], scale: [0.22, 0.5, 0.25], color: [0.03, 0.3, 0.5] }
    ];
    for (const part of parts) {
      let model = mat4Multiply(base, mat4Model(...part.offset, ...part.scale));
      if (reflected) model = mat4Multiply(reflection, model);
      drawMesh(cube, model, part.color, alpha, reflected ? 0 : 0.08);
    }
  }

  function drawSceneObjects(state, reflected) {
    const alpha = reflected ? 0.22 : 1;
    if (state.mode === 'menu') {
      drawPlayerModel({ x: 0, y: 0, z: -5, tilt: 0 }, state.time * 0.8, reflected, alpha);
      for (let index = 0; index < 3; index += 1) {
        let model = mat4Model(
          Math.sin(state.time + index) * 2,
          1.5 + index * 0.4,
          -6 - index * 2,
          0.35,
          0.35,
          0.35,
          state.time * 2 + index
        );
        if (reflected) model = mat4Multiply(reflection, model);
        drawMesh(octahedron, model, [1.0, 0.65, 0.1], alpha, reflected ? 0 : 0.6);
      }
      return;
    }
    for (const obstacle of state.obstacles) {
      const isDrone = obstacle.type === 'drone';
      let model = mat4Model(
        obstacle.x,
        isDrone ? obstacle.y : 0.5,
        obstacle.z,
        isDrone ? 0.8 : 1.2,
        isDrone ? 0.5 : 1.0,
        isDrone ? 0.8 : 0.6,
        isDrone ? state.time * 2 + obstacle.phase : 0
      );
      if (reflected) model = mat4Multiply(reflection, model);
      drawMesh(cube, model, isDrone ? [0.75, 0.3, 0.9] : [0.9, 0.2, 0.25], alpha, reflected ? 0 : 0.12);
    }
    for (const item of state.items) {
      let model = mat4Model(
        item.x,
        item.y + Math.sin(state.time * 3 + item.phase) * 0.2,
        item.z,
        0.35,
        0.35,
        0.35,
        state.time * 2 + item.phase
      );
      if (reflected) model = mat4Multiply(reflection, model);
      drawMesh(octahedron, model, [1.0, 0.65, 0.1], alpha, reflected ? 0 : 0.6);
    }
    drawPlayerModel(state.player, 0, reflected, alpha);
    if (!reflected) {
      for (const particle of state.particles) {
        const model = mat4Model(particle.x, particle.y, particle.z, particle.size, particle.size, particle.size);
        drawMesh(cube, model, particle.color, Math.max(0, particle.life / particle.maxLife), 0.3);
      }
    }
  }

  function render(state) {
    resizeIfNeeded();
    const projection = mat4Perspective(Math.PI / 3, canvas.width / canvas.height, 0.1, 400);
    let eye;
    let center;
    if (state.mode === 'menu') {
      eye = [Math.sin(state.time * 0.25) * 5, 4.5, 10];
      center = [0, 1.2, -10];
    } else {
      const shake = state.shake > 0 ? Math.sin(state.time * 80) * state.shake : 0;
      eye = [state.player.x * 0.25 + shake, 4.2, 8];
      center = [state.player.x * 0.25, 1.2, -14];
    }
    const view = mat4LookAt(eye, center, [0, 1, 0]);

    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.enable(gl.DEPTH_TEST);
    gl.depthMask(true);
    gl.clearColor(0.02, 0.03, 0.08, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    gl.useProgram(terrainProgram);
    gl.uniformMatrix4fv(terrain.view, false, view);
    gl.uniformMatrix4fv(terrain.projection, false, projection);
    gl.uniform1f(terrain.scroll, state.scroll);
    gl.uniform3fv(terrain.colorA, [0.05, 0.15, 0.25]);
    gl.uniform3fv(terrain.colorB, [0.2, 0.55, 0.65]);
    gl.uniform3fv(terrain.camera, eye);
    gl.bindBuffer(gl.ARRAY_BUFFER, terrainMesh.positionBuffer);
    gl.vertexAttribPointer(terrain.position, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(terrain.position);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, terrainMesh.indexBuffer);
    gl.drawElements(gl.TRIANGLES, terrainMesh.count, gl.UNSIGNED_SHORT, 0);

    gl.useProgram(sceneProgram);
    gl.uniformMatrix4fv(scene.view, false, view);
    gl.uniformMatrix4fv(scene.projection, false, projection);
    gl.uniform3fv(scene.camera, eye);
    gl.uniform3fv(scene.light, [0.4, 0.8, 0.3]);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    drawSceneObjects(state, true);
    gl.depthMask(true);
    gl.disable(gl.BLEND);
    drawSceneObjects(state, false);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(postProgram);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(post.scene, 0);
    gl.uniform2f(post.resolution, canvas.width, canvas.height);
    gl.uniform1f(post.time, state.time);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.vertexAttribPointer(post.position, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(post.position);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.enable(gl.DEPTH_TEST);
  }

  return { render };
}
