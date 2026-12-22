const canvas = document.querySelector("#garden");
const experience = document.querySelector(".experience");
const intro = document.querySelector("#intro");
const button = document.querySelector("#open-button");
const replay = document.querySelector("#replay");
const replayButton = document.querySelector("#replay-button");
const soundNote = document.querySelector("#sound-note");
const openingStatus = document.querySelector("#opening-status");
const openingStatusText = document.querySelector("#opening-status-text");
const loading = document.querySelector("#loading");
const emblemEngraving = document.querySelector("#emblem-engraving");
const headline = document.querySelector("#headline");
const eyebrow = document.querySelector("#eyebrow");
const subhead = document.querySelector("#subhead");
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
const THREE = window.THREE;
const gsap = window.gsap;

function showStartupError(message) {
  loading.classList.remove("is-hidden");
  loading.textContent = message;
  button.disabled = true;
}

window.addEventListener("error", (event) => {
  if (event.target instanceof HTMLScriptElement) {
    showStartupError("A 3D library could not load. Check your internet connection and reload.");
  }
});

window.addEventListener("unhandledrejection", () => {
  showStartupError("The 3D garden could not start. Check your connection and reload.");
});

if (!THREE) {
  showStartupError("Three.js could not load. Check your internet connection and reload.");
  throw new Error("Three.js failed to load before script.js.");
}

if (!gsap) {
  showStartupError("GSAP could not load. Check your internet connection and reload.");
  throw new Error("GSAP did not load. Check your internet connection and reload the experience.");
}

const scene = new THREE.Scene();
scene.background = new THREE.Color("#09070b");
scene.fog = new THREE.FogExp2("#09070b", 0.022);

const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 80);
const defaultCamera = new THREE.Vector3(0, 3.55, 13.8);
const finalCamera = new THREE.Vector3(0, 4.05, 13.2);
const cameraTarget = new THREE.Vector3(0, 2.05, 0);
camera.position.copy(defaultCamera);
camera.lookAt(cameraTarget);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false,
  powerPreference: "high-performance",
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
if ("outputColorSpace" in renderer) {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
} else {
  renderer.outputEncoding = THREE.sRGBEncoding;
}
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.68;

scene.add(new THREE.HemisphereLight(0xffe7f0, 0x100d13, 0.12));

const keyLight = new THREE.DirectionalLight(0xffdfc8, 0.7);
keyLight.position.set(-4, 8, 6);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
keyLight.shadow.bias = -0.00025;
keyLight.shadow.normalBias = 0.035;
keyLight.shadow.radius = 4;
keyLight.shadow.camera.left = -8;
keyLight.shadow.camera.right = 8;
keyLight.shadow.camera.top = 10;
keyLight.shadow.camera.bottom = -6;
scene.add(keyLight);

const flowerKey = new THREE.DirectionalLight(0xffe6dc, 0.3);
flowerKey.position.set(2.5, 4.5, 7);
scene.add(flowerKey);

const fillLight = new THREE.PointLight(0xffb8c5, 1.15, 14, 2);
fillLight.position.set(3, 4, 2.5);
scene.add(fillLight);

const rimLight = new THREE.PointLight(0x9f6cdb, 1.7, 15, 2);
rimLight.position.set(-4, 4, -4);
scene.add(rimLight);

const backFill = new THREE.PointLight(0xffc6d4, 0.65, 16, 2);
backFill.position.set(0, 4.2, -5);
scene.add(backFill);

const boxGroup = new THREE.Group();
scene.add(boxGroup);

const bouquetPivot = new THREE.Group();
bouquetPivot.position.y = 1.48;
scene.add(bouquetPivot);

const flowerGroup = new THREE.Group();
flowerGroup.position.y = -1.48;
bouquetPivot.add(flowerGroup);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  new THREE.MeshBasicMaterial({ color: 0x030203, toneMapped: false }),
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.025;
scene.add(ground);

const groundShadow = new THREE.Mesh(
  new THREE.PlaneGeometry(200, 200),
  new THREE.ShadowMaterial({ color: 0x000000, opacity: 0.24 }),
);
groundShadow.rotation.x = -Math.PI / 2;
groundShadow.position.y = -0.02;
groundShadow.receiveShadow = true;
scene.add(groundShadow);

const goldMaterial = new THREE.MeshStandardMaterial({
  color: 0xe4bb75,
  metalness: 0.78,
  roughness: 0.24,
});
const boxMaterial = new THREE.MeshStandardMaterial({
  color: 0x302029,
  metalness: 0.3,
  roughness: 0.3,
});
const innerMaterial = new THREE.MeshStandardMaterial({
  color: 0x714552,
  metalness: 0.1,
  roughness: 0.58,
});
const ribbonMaterial = new THREE.MeshStandardMaterial({
  color: 0xd8819d,
  metalness: 0.31,
  roughness: 0.29,
  side: THREE.DoubleSide,
});

function addMesh(parent, geometry, material, position, scale, castShadow = true) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...position);
  if (scale) mesh.scale.set(...scale);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function makeBox() {
  const base = addMesh(boxGroup, new THREE.BoxGeometry(3.7, 1.45, 2.85), boxMaterial, [0, 0.75, 0], null);
  const inset = addMesh(boxGroup, new THREE.BoxGeometry(3.55, 0.08, 2.69), innerMaterial, [0, 1.5, 0], null, false);
  const footGeometry = new THREE.BoxGeometry(0.45, 0.13, 0.45);
  for (const x of [-1.48, 1.48]) {
    for (const z of [-1.05, 1.05]) {
      addMesh(boxGroup, footGeometry, goldMaterial, [x, 0.08, z], null);
    }
  }

  const bottomTrim = addMesh(boxGroup, new THREE.BoxGeometry(3.73, 0.045, 2.88), goldMaterial, [0, 0.2, 0], null);
  const topTrim = addMesh(boxGroup, new THREE.BoxGeometry(3.75, 0.07, 2.9), goldMaterial, [0, 1.49, 0], null);
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 1.48, -1.39);
  boxGroup.add(lidPivot);

  const lid = addMesh(lidPivot, new THREE.BoxGeometry(3.87, 0.42, 3.02), boxMaterial, [0, 0.2, 1.4], null);
  addMesh(lidPivot, new THREE.BoxGeometry(3.79, 0.045, 0.055), goldMaterial, [0, 0.1, 2.91], null);
  addMesh(lidPivot, new THREE.BoxGeometry(0.065, 0.04, 3), goldMaterial, [-1.89, 0.12, 1.4], null);
  addMesh(lidPivot, new THREE.BoxGeometry(0.065, 0.04, 3), goldMaterial, [1.89, 0.12, 1.4], null);
  lid.castShadow = true;

  const ribbonFront = addMesh(boxGroup, new THREE.BoxGeometry(0.34, 1.4, 2.91), ribbonMaterial, [0, 0.75, 0], null);
  const ribbonTop = addMesh(boxGroup, new THREE.BoxGeometry(0.34, 0.045, 2.93), ribbonMaterial, [0, 1.54, 0], null, false);
  const bow = new THREE.Group();
  bow.position.set(0, 1.69, 0);
  boxGroup.add(bow);

  const loopGeometry = new THREE.TorusGeometry(0.36, 0.055, 10, 36, Math.PI * 1.78);
  const leftLoop = addMesh(bow, loopGeometry, ribbonMaterial, [-0.34, 0.13, 0], [1, 0.66, 0.66]);
  leftLoop.rotation.z = 0.4;
  const rightLoop = addMesh(bow, loopGeometry, ribbonMaterial, [0.34, 0.13, 0], [1, 0.66, 0.66]);
  rightLoop.rotation.z = Math.PI - 0.4;
  const knot = addMesh(bow, new THREE.SphereGeometry(0.14, 18, 12), ribbonMaterial, [0, 0.12, 0.03], [1, 0.78, 0.62]);
  const tailGeometry = new THREE.BoxGeometry(0.13, 0.54, 0.06);
  const leftTail = addMesh(bow, tailGeometry, ribbonMaterial, [-0.19, -0.2, 0.06], null);
  const rightTail = addMesh(bow, tailGeometry, ribbonMaterial, [0.19, -0.2, 0.06], null);
  leftTail.rotation.z = 0.2;
  rightTail.rotation.z = -0.2;

  const emblem = addMesh(boxGroup, new THREE.CylinderGeometry(0.42, 0.42, 0.045, 64), goldMaterial, [1.35, 1.17, 1.438], null);
  emblem.rotation.x = Math.PI / 2;
  const emblemRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.398, 0.018, 12, 64),
    goldMaterial,
  );
  emblemRing.position.set(1.35, 1.17, 1.465);
  emblemRing.castShadow = true;
  boxGroup.add(emblemRing);

  const heartShape = new THREE.Shape();
  heartShape.moveTo(0, -0.19);
  heartShape.bezierCurveTo(-0.055, -0.13, -0.205, -0.05, -0.205, 0.05);
  heartShape.bezierCurveTo(-0.205, 0.18, -0.07, 0.215, 0, 0.12);
  heartShape.bezierCurveTo(0.07, 0.215, 0.205, 0.18, 0.205, 0.05);
  heartShape.bezierCurveTo(0.205, -0.05, 0.055, -0.13, 0, -0.19);
  const heart = new THREE.Mesh(
    new THREE.ExtrudeGeometry(heartShape, {
      depth: 0.018,
      bevelEnabled: true,
      bevelSegments: 3,
      bevelSize: 0.006,
      bevelThickness: 0.008,
      curveSegments: 24,
    }),
    new THREE.MeshPhysicalMaterial({
      color: 0xe46f91,
      roughness: 0.38,
      metalness: 0.03,
      clearcoat: 0.4,
      clearcoatRoughness: 0.34,
      sheen: 0.32,
      sheenColor: new THREE.Color(0xffc0cf),
    }),
  );
  heart.position.set(1.35, 1.17, 1.46);
  heart.castShadow = true;
  boxGroup.add(heart);

  const letterShape = new THREE.Shape();
  letterShape.moveTo(-0.083, -0.118);
  letterShape.lineTo(-0.083, -0.098);
  letterShape.lineTo(-0.066, -0.098);
  letterShape.lineTo(-0.066, 0.098);
  letterShape.lineTo(-0.083, 0.098);
  letterShape.lineTo(-0.083, 0.118);
  letterShape.lineTo(-0.028, 0.118);
  letterShape.lineTo(0.061, -0.027);
  letterShape.lineTo(0.061, 0.098);
  letterShape.lineTo(0.044, 0.098);
  letterShape.lineTo(0.044, 0.118);
  letterShape.lineTo(0.099, 0.118);
  letterShape.lineTo(0.099, 0.098);
  letterShape.lineTo(0.082, 0.098);
  letterShape.lineTo(0.082, -0.098);
  letterShape.lineTo(0.099, -0.098);
  letterShape.lineTo(0.099, -0.118);
  letterShape.lineTo(0.044, -0.118);
  letterShape.lineTo(-0.045, 0.027);
  letterShape.lineTo(-0.045, -0.098);
  letterShape.lineTo(-0.028, -0.098);
  letterShape.lineTo(-0.028, -0.118);
  letterShape.closePath();
  const monogram = new THREE.Mesh(
    new THREE.ExtrudeGeometry(letterShape, {
      depth: 0.008,
      bevelEnabled: true,
      bevelSegments: 2,
      bevelSize: 0.002,
      bevelThickness: 0.002,
    }),
    new THREE.MeshStandardMaterial({
      color: 0xffead4,
      metalness: 0.48,
      roughness: 0.28,
    }),
  );
  monogram.position.set(1.35, 1.17, 1.49);
  monogram.castShadow = true;
  boxGroup.add(monogram);

  return { base, inset, lidPivot, lid, ribbonFront, ribbonTop, bow, emblem, emblemRing, heart, monogram, bottomTrim, topTrim };
}

const boxParts = makeBox();

const glow = new THREE.PointLight(0xffa1c1, 0, 9, 1.35);
glow.position.set(0, 1.85, 0);
scene.add(glow);

const floorGlow = new THREE.Mesh(
  new THREE.CircleGeometry(2.5, 64),
  new THREE.MeshBasicMaterial({ color: 0xe7769f, transparent: true, opacity: 0, depthWrite: false }),
);
floorGlow.rotation.x = -Math.PI / 2;
floorGlow.position.y = 0.012;
scene.add(floorGlow);

function createPetalGeometry(type) {
  const segments = type === "rose" ? 28 : 24;
  const across = 14;
  const thickness = type === "tulip" ? 0.01 : 0.008;
  const positions = [];
  const uvs = [];
  const colors = [];
  const indices = [];

  for (let row = 0; row <= segments; row += 1) {
    const t = row / segments;
    const rootEase = THREE.MathUtils.smoothstep(t, 0, 0.22);
    const widthProfile = type === "rose"
      ? 0.055 + 0.945 * Math.pow(Math.sin(Math.PI * (0.82 * t + 0.08)), 0.58)
      : type === "tulip"
        ? 0.035 + 0.965 * Math.pow(Math.max(0, Math.sin(Math.PI * t)), 0.68)
        : 0.025 + 0.975 * Math.pow(Math.max(0, Math.sin(Math.PI * t)), 0.62);
    const profile = Math.max(0.025, widthProfile) * (0.12 + 0.88 * rootEase);
    const endCurl = type === "rose" ? 0.12 : type === "tulip" ? 0.18 : 0.1;
    const cup = type === "lily" ? 0.09 : type === "rose" ? 0.11 : 0.14;

    for (let column = 0; column <= across; column += 1) {
      const u = column / across;
      const side = u - 0.5;
      const edge = Math.abs(side) * 2;
      const waviness = type === "rose" ? 0.005 : 0.004;
      const irregularity = Math.sin(t * Math.PI * 2 + u * Math.PI * 2) * waviness * edge * rootEase;
      const shoulder = 0.96 + 0.04 * Math.sin(t * Math.PI * 1.6);
      const x = side * profile * shoulder + irregularity;
      const roundedTip = type === "rose" ? 0.04 : type === "tulip" ? 0.065 : 0.025;
      const y = t - roundedTip * Math.pow(edge, 1.7) * THREE.MathUtils.smoothstep(t, 0.72, 1)
        + 0.025 * Math.sin(t * Math.PI) * side;
      const longitudinalCurve = endCurl * Math.sin(t * Math.PI * 0.82)
        + 0.035 * Math.sin(t * Math.PI * 2.4) * (type === "lily" ? 1 : 0.55);
      const edgeLift = cup * Math.pow(edge, 1.8) * Math.sin(Math.PI * (0.2 + t * 0.78));
      const veinRidge = 0.018 * (1 - edge) * Math.sin(t * Math.PI);
      const z = longitudinalCurve + edgeLift + veinRidge;
      const localThickness = thickness * (0.28 + 0.72 * Math.sin(Math.PI * Math.min(0.98, t)) ** 0.55)
        * (0.72 + 0.28 * (1 - edge));
      positions.push(
        x, y, z + localThickness * 0.5,
        x, y, z - localThickness * 0.5,
      );
      const centerLight = 0.94 + 0.06 * (1 - edge);
      const tipLight = 0.93 + 0.07 * Math.sin(t * Math.PI * 0.8);
      const colorVariation = centerLight * tipLight;
      colors.push(
        colorVariation,
        colorVariation * (type === "lily" ? 0.99 : 0.96),
        colorVariation * (type === "lily" ? 0.98 : 0.98),
        colorVariation * 0.94,
        colorVariation * 0.91,
        colorVariation * 0.93,
      );
      uvs.push(u, t, u, t);
    }
  }

  for (let row = 0; row < segments; row += 1) {
    for (let column = 0; column < across; column += 1) {
      const a = (row * (across + 1) + column) * 2;
      const b = a + (across + 1) * 2;
      indices.push(
        a, a + 2, b, a + 2, b + 2, b,
        a + 1, b + 1, a + 3, a + 3, b + 1, b + 3,
      );
    }
  }

  const addEdge = (pointA, pointB) => {
    const a = pointA * 2;
    const b = pointB * 2;
    indices.push(a, a + 1, b, b, a + 1, b + 1);
  };
  for (let column = 0; column < across; column += 1) {
    addEdge(column, column + 1);
    addEdge(segments * (across + 1) + column, segments * (across + 1) + column + 1);
  }
  for (let row = 0; row < segments; row += 1) {
    addEdge(row * (across + 1), (row + 1) * (across + 1));
    addEdge(row * (across + 1) + across, (row + 1) * (across + 1) + across);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.userData.grid = { segments, across };
  geometry.computeVertexNormals();
  return geometry;
}

function createRoseReceptacleGeometry() {
  const rings = 10;
  const sectors = 40;
  const positions = [];
  const colors = [];
  const indices = [];
  const centerColor = new THREE.Color(0x531126);
  const edgeColor = new THREE.Color(0x9f2d49);

  for (let ring = 0; ring <= rings; ring += 1) {
    const radius = ring / rings * 0.18;
    const blend = ring / rings;
    const color = centerColor.clone().lerp(edgeColor, blend * 0.8);
    for (let sector = 0; sector <= sectors; sector += 1) {
      const angle = sector / sectors * Math.PI * 2;
      positions.push(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
        -0.025 + 0.04 * blend * blend,
      );
      colors.push(color.r, color.g, color.b);
    }
  }

  for (let ring = 0; ring < rings; ring += 1) {
    for (let sector = 0; sector < sectors; sector += 1) {
      const a = ring * (sectors + 1) + sector;
      const b = a + sectors + 1;
      indices.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function makePetalTexture(type) {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 512;
  const context = canvas.getContext("2d");
  const gradient = context.createLinearGradient(0, 0, 0, canvas.height);
  if (type === "rose") {
    gradient.addColorStop(0, "#e997a5");
    gradient.addColorStop(0.16, "#d55370");
    gradient.addColorStop(0.42, "#bd3457");
    gradient.addColorStop(0.76, "#982642");
    gradient.addColorStop(1, "#692039");
  } else if (type === "tulip") {
    gradient.addColorStop(0, "#ef9bb4");
    gradient.addColorStop(0.18, "#e66f97");
    gradient.addColorStop(0.48, "#cf4e7a");
    gradient.addColorStop(0.82, "#ac3d68");
    gradient.addColorStop(1, "#75344f");
  } else {
    gradient.addColorStop(0, "#f3e4dc");
    gradient.addColorStop(0.17, "#f6dce0");
    gradient.addColorStop(0.34, "#f0c8d1");
    gradient.addColorStop(0.76, "#e4aebe");
    gradient.addColorStop(1, "#b76f88");
  }
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);
  const center = canvas.width / 2;
  const veinCount = type === "lily" ? 8 : type === "rose" ? 4 : 5;
  for (let vein = -veinCount; vein <= veinCount; vein += 1) {
    context.beginPath();
    context.moveTo(center, canvas.height * 0.025);
    context.bezierCurveTo(
      center + vein * 1.4, canvas.height * 0.28,
      center + vein * 4.8, canvas.height * 0.68,
      center + vein * 6.1, canvas.height * (0.88 + Math.abs(vein) * 0.002),
    );
    context.strokeStyle = type === "lily"
      ? (vein === 0 ? "rgba(166,83,106,0.19)" : "rgba(177,103,121,0.045)")
      : (vein === 0 ? "rgba(105,25,51,0.075)" : "rgba(255,220,228,0.025)");
    context.lineWidth = vein === 0 ? 1.05 : 0.48;
    context.stroke();
  }
  if (type === "lily") {
    for (let i = 0; i < 120; i += 1) {
      const y = canvas.height * (0.65 + Math.random() * 0.3);
      const x = center + (Math.random() - 0.5) * canvas.width * 0.48;
      context.fillStyle = `rgba(158,70,99,${0.08 + Math.random() * 0.17})`;
      context.beginPath();
      context.ellipse(x, y, 0.8 + Math.random() * 1.3, 1.2 + Math.random() * 2, 0, 0, Math.PI * 2);
      context.fill();
    }
  }
  for (let i = 0; i < 1200; i += 1) {
    const alpha = Math.random() * 0.008;
    context.fillStyle = Math.random() > 0.5
      ? `rgba(255,245,239,${alpha})`
      : `rgba(82,35,49,${alpha})`;
    context.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 1, 1);
  }
  const texture = new THREE.CanvasTexture(canvas);
  if ("colorSpace" in texture) {
    texture.colorSpace = THREE.SRGBColorSpace;
  } else {
    texture.encoding = THREE.sRGBEncoding;
  }
  texture.anisotropy = 4;
  return texture;
}

function makePetalReliefTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  context.fillStyle = "#808080";
  context.fillRect(0, 0, canvas.width, canvas.height);
  for (let vein = -8; vein <= 8; vein += 1) {
    context.beginPath();
    context.moveTo(canvas.width / 2, 12);
    context.quadraticCurveTo(
      canvas.width / 2 + vein * 2.2,
      canvas.height * 0.48,
      canvas.width / 2 + vein * 4.3,
      canvas.height - 10,
    );
    context.strokeStyle = vein % 2 === 0 ? "rgba(255,255,255,0.09)" : "rgba(24,24,24,0.07)";
    context.lineWidth = vein === 0 ? 1.5 : 0.75;
    context.stroke();
  }
  for (let i = 0; i < 1000; i += 1) {
    const shade = Math.random() > 0.5 ? 255 : 20;
    context.fillStyle = `rgba(${shade},${shade},${shade},${Math.random() * 0.035})`;
    context.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 1, 1);
  }
  return new THREE.CanvasTexture(canvas);
}

const petalTextures = {
  rose: makePetalTexture("rose"),
  tulip: makePetalTexture("tulip"),
  lily: makePetalTexture("lily"),
};
const petalReliefTexture = makePetalReliefTexture();

const stemMaterials = [
  new THREE.MeshStandardMaterial({ color: 0x416a43, roughness: 0.79 }),
  new THREE.MeshStandardMaterial({ color: 0x547d4d, roughness: 0.75 }),
  new THREE.MeshStandardMaterial({ color: 0x35583b, roughness: 0.83 }),
];

function createLeafGeometry() {
  const rows = 24;
  const columns = 10;
  const positions = [];
  const uvs = [];
  const indices = [];
  for (let row = 0; row <= rows; row += 1) {
    const t = row / rows;
    const fullness = Math.pow(Math.sin(Math.PI * Math.pow(t, 0.8)), 0.76);
    for (let column = 0; column <= columns; column += 1) {
      const side = column / columns - 0.5;
      positions.push(side * 0.31 * (0.06 + fullness), t, 0.025 * Math.sin(t * Math.PI) + Math.abs(side) * 0.065 * fullness);
      uvs.push(column / columns, t);
    }
  }
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const a = row * (columns + 1) + column;
      const b = a + columns + 1;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

const leafGeometry = createLeafGeometry();
function makeLeafTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  const gradient = context.createLinearGradient(0, 0, canvas.width, 0);
  gradient.addColorStop(0, "#52714b");
  gradient.addColorStop(0.5, "#91a36d");
  gradient.addColorStop(1, "#405f43");
  context.fillStyle = gradient;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = "rgba(214,220,157,0.27)";
  context.lineWidth = 1.4;
  context.beginPath();
  context.moveTo(canvas.width / 2, 0);
  context.bezierCurveTo(canvas.width / 2 - 5, 80, canvas.width / 2 + 4, 170, canvas.width / 2, canvas.height);
  context.stroke();
  for (let side = -1; side <= 1; side += 2) {
    for (let row = 24; row < 240; row += 23) {
      const bend = Math.sin(row * 0.03) * 3;
      context.beginPath();
      context.moveTo(canvas.width / 2, row);
      context.quadraticCurveTo(canvas.width / 2 + side * 20 + bend, row + 7, canvas.width / 2 + side * 45, row + 15);
      context.strokeStyle = "rgba(221,224,172,0.12)";
      context.lineWidth = 0.65;
      context.stroke();
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
    if ("colorSpace" in texture) {
      texture.colorSpace = THREE.SRGBColorSpace;
    } else {
      texture.encoding = THREE.sRGBEncoding;
    }
  texture.anisotropy = 4;
  return texture;
}
const leafTexture = makeLeafTexture();
const leafMaterials = [
  new THREE.MeshStandardMaterial({ color: 0x8fa37a, map: leafTexture, roughness: 0.82, side: THREE.DoubleSide }),
  new THREE.MeshStandardMaterial({ color: 0x829873, map: leafTexture, roughness: 0.86, side: THREE.DoubleSide }),
];
const leafVeinMaterial = new THREE.MeshStandardMaterial({ color: 0x758854, roughness: 0.84 });

function addStemLeaf(parent, position, direction, colorIndex) {
  const leaf = new THREE.Group();
  leaf.position.set(...position);
  leaf.rotation.z = direction;
  leaf.rotation.x = 0.22;
  parent.add(leaf);
  addMesh(leaf, leafGeometry, leafMaterials[colorIndex], [0, 0, 0], null, true);
  const vein = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.015, 0.025),
    new THREE.Vector3(0, 0.32, 0.055),
    new THREE.Vector3(0, 0.7, 0.06),
    new THREE.Vector3(0, 0.99, 0.015),
  ]);
  addMesh(leaf, new THREE.TubeGeometry(vein, 14, 0.0045, 5, false), leafVeinMaterial, [0, 0, 0], null, false);
  return leaf;
}

function addPetal(parent, geometry, material, angle, tilt, lengthScale, widthScale, openState) {
  const hinge = new THREE.Group();
  hinge.rotation.z = angle;
  hinge.rotation.x = tilt;
  parent.add(hinge);
  const petalGeometry = geometry.clone();
  const position = petalGeometry.attributes.position;
  const { segments, across } = petalGeometry.userData.grid;
  const variation = Math.random() * Math.PI * 2;
  const columns = across + 1;
  for (let vertex = 0; vertex < position.count; vertex += 1) {
    const gridVertex = Math.floor(vertex / 2);
    const row = Math.floor(gridVertex / columns);
    const column = gridVertex % columns;
    const t = row / segments;
    const u = column / across;
    const edge = Math.abs(u - 0.5) * 2;
    const body = Math.sin(Math.PI * t);
    const x = position.getX(vertex);
    const y = position.getY(vertex);
    const z = position.getZ(vertex);
    position.setXYZ(
      vertex,
      x * (1 + 0.025 * Math.sin(t * 8 + variation) * edge),
      y + 0.004 * Math.sin(u * Math.PI * 2 + variation) * body,
      z + 0.004 * Math.sin(t * 13 + variation) * body * (1 - edge * 0.35),
    );
  }
  position.needsUpdate = true;
  petalGeometry.computeVertexNormals();
  const petal = addMesh(hinge, petalGeometry, material, [0, 0, 0], [0.001, 0.001, 0.001], true);
  petal.receiveShadow = false;
  petal.userData.openScale = new THREE.Vector3(widthScale, lengthScale, 1);
  petal.userData.openState = openState;
  petal.userData.hinge = hinge;
  petal.userData.initialRotationX = tilt;
  petal.userData.openRotationX = tilt;
  petal.userData.initialAngleZ = angle;
  petal.userData.openAngleZ = angle;
  return petal;
}

const flowerAnimations = [];
const flowerPalette = {
  rose: [0x79152d, 0xb7294e, 0xe17891, 0x96253e, 0xc84d71, 0xe9a0ae],
  tulip: [0xd94470, 0xe97d9d, 0xb65b91, 0xed9bb4],
  lily: [0xf8eee6, 0xf0b2c0, 0xe7d1e4, 0xf6e8dc],
};

const plantSpecs = [
  { type: "rose", x: -1.28, z: 0.25, height: 3.86, size: 0.76, color: 0, tilt: -0.08 },
  { type: "tulip", x: -0.82, z: -0.43, height: 4.56, size: 0.7, color: 0, tilt: 0.05 },
  { type: "lily", x: -0.27, z: -0.1, height: 4.88, size: 0.77, color: 0, tilt: -0.035 },
  { type: "rose", x: 0.38, z: -0.42, height: 4.66, size: 0.75, color: 1, tilt: 0.045, stage: 0.78 },
  { type: "tulip", x: 0.94, z: -0.18, height: 4.48, size: 0.68, color: 1, tilt: -0.075, stage: 0.86 },
  { type: "lily", x: 1.3, z: 0.21, height: 4.5, size: 0.74, color: 1, tilt: 0.06 },
  { type: "rose", x: -1.42, z: -0.08, height: 3.62, size: 0.68, color: 2, tilt: 0.08 },
  { type: "tulip", x: -0.53, z: 0.53, height: 3.83, size: 0.63, color: 2, tilt: -0.05 },
  { type: "rose", x: 0.61, z: 0.48, height: 3.98, size: 0.67, color: 3, tilt: 0.075 },
  { type: "lily", x: 0.13, z: -0.68, height: 4.18, size: 0.68, color: 2, tilt: -0.065 },
  { type: "rose", x: -1.02, z: -0.68, height: 4.02, size: 0.68, color: 4, tilt: 0.035 },
  { type: "tulip", x: 1.18, z: 0.5, height: 3.86, size: 0.62, color: 3, tilt: -0.07 },
  { type: "rose", x: -0.12, z: 0.7, height: 3.7, size: 0.64, color: 5, tilt: 0.025 },
  { type: "lily", x: -1.18, z: -0.37, height: 4.28, size: 0.7, color: 3, tilt: -0.025 },
  { type: "tulip", x: 0.57, z: -0.67, height: 4.72, size: 0.65, color: 1, tilt: 0.065 },
  { type: "rose", x: 1.4, z: -0.48, height: 4.02, size: 0.65, color: 2, tilt: -0.08 },
];

function buildFlower(spec, order) {
  const animationStart = flowerAnimations.length;
  const plant = new THREE.Group();
  const rootAngle = order * 2.399;
  const rootX = Math.cos(rootAngle) * 0.17;
  const rootZ = Math.sin(rootAngle) * 0.13;
  const headOffsetX = spec.x - rootX;
  const headOffsetZ = spec.z - rootZ;
  plant.position.set(rootX, 1.46, rootZ);
  plant.rotation.z = spec.tilt;
  flowerGroup.add(plant);

  const height = spec.height - 1.46;
  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(headOffsetX * 0.08, height * 0.25, headOffsetZ * 0.08),
    new THREE.Vector3(headOffsetX * 0.3, height * 0.52, headOffsetZ * 0.3),
    new THREE.Vector3(headOffsetX * 0.76, height * 0.82, headOffsetZ * 0.76),
    new THREE.Vector3(headOffsetX, height, headOffsetZ),
  ]);
  const stemMaterial = stemMaterials[order % stemMaterials.length];
  const stemRows = 42;
  const stemSides = 9;
  const stemFrames = stemCurve.computeFrenetFrames(stemRows, false);
  const stemPositions = [];
  const stemUvs = [];
  const stemIndices = [];
  for (let row = 0; row <= stemRows; row += 1) {
    const t = row / stemRows;
    const point = stemCurve.getPointAt(t);
    const radius = (0.026 - t * 0.012) * (1 + 0.035 * Math.sin(t * 31 + order));
    for (let side = 0; side <= stemSides; side += 1) {
      const angle = (side / stemSides) * Math.PI * 2;
      const normal = stemFrames.normals[row].clone().multiplyScalar(Math.cos(angle));
      normal.addScaledVector(stemFrames.binormals[row], Math.sin(angle));
      stemPositions.push(point.x + normal.x * radius, point.y + normal.y * radius, point.z + normal.z * radius);
      stemUvs.push(side / stemSides, t);
    }
  }
  for (let row = 0; row < stemRows; row += 1) {
    for (let side = 0; side < stemSides; side += 1) {
      const a = row * (stemSides + 1) + side;
      const b = a + stemSides + 1;
      stemIndices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const stemGeometry = new THREE.BufferGeometry();
  stemGeometry.setAttribute("position", new THREE.Float32BufferAttribute(stemPositions, 3));
  stemGeometry.setAttribute("uv", new THREE.Float32BufferAttribute(stemUvs, 2));
  stemGeometry.setIndex(stemIndices);
  stemGeometry.computeVertexNormals();
  const stem = addMesh(plant, stemGeometry, stemMaterial, [0, 0, 0], [0.001, 0.001, 0.001]);

  for (let leafIndex = 0; leafIndex < 3; leafIndex += 1) {
    const anchor = 0.27 + leafIndex * 0.16;
    const point = stemCurve.getPointAt(anchor);
    const leaf = addStemLeaf(
      plant,
      [point.x, point.y, point.z],
      (leafIndex % 2 === 0 ? -1 : 1) * (0.82 + (order % 3) * 0.11),
      order % 2,
    );
    leaf.rotation.y = leafIndex % 2 === 0 ? 0.2 : -0.2;
    leaf.scale.setScalar(0.001);
    leaf.userData.anchor = anchor;
    leaf.userData.order = order;
    leaf.userData.basePosition = leaf.position.clone();
    leaf.userData.openScale = new THREE.Vector3(0.88 + Math.random() * 0.16, 0.58 + Math.random() * 0.14, 1);
    flowerAnimations.push({ mesh: leaf, type: "leaf" });
  }

  const head = new THREE.Group();
  head.rotation.x = spec.type === "tulip" ? -0.05 : 0.03;
  head.rotation.z = (order % 2 === 0 ? 1 : -1) * (0.025 + Math.random() * 0.035);
  head.position.set(headOffsetX, 0, headOffsetZ);
  plant.add(head);

  const palette = flowerPalette[spec.type];
  const baseColor = new THREE.Color(palette[spec.color]);
  const petalMaterials = [0.82, 1, 1.12].map((shade) => new THREE.MeshPhysicalMaterial({
    color: baseColor.clone().multiplyScalar(shade * (0.96 + Math.random() * 0.08)),
    map: petalTextures[spec.type],
    bumpMap: petalReliefTexture,
    bumpScale: 0.001,
    roughness: spec.type === "rose" ? 0.82 : spec.type === "tulip" ? 0.77 : 0.74,
    metalness: 0,
    clearcoat: 0.015,
    clearcoatRoughness: 0.72,
    sheen: 0.52,
    sheenRoughness: 0.68,
    sheenColor: new THREE.Color(spec.type === "rose" ? 0xe98ca0 : 0xffe4e8),
    side: THREE.DoubleSide,
    vertexColors: true,
  }));
  const petalGeometry = createPetalGeometry(spec.type);

  if (spec.type === "rose") {
    const sepalMaterial = new THREE.MeshStandardMaterial({
      color: 0x526a3f,
      roughness: 0.82,
      side: THREE.DoubleSide,
      vertexColors: true,
    });
    for (let sepalIndex = 0; sepalIndex < 5; sepalIndex += 1) {
      const angle = (sepalIndex / 5) * Math.PI * 2 + order * 0.3;
      const sepal = addPetal(
        head,
        petalGeometry,
        sepalMaterial,
        angle,
        0.25,
        0.29 * spec.size,
        0.19 * spec.size,
        1,
      );
      sepal.userData.delay = 2.36 + sepalIndex * 0.035;
      sepal.userData.initialRotationX = 0.25;
      sepal.userData.openRotationX = 0.48;
      sepal.userData.hinge.position.set(
        -Math.sin(angle) * 0.06 * spec.size,
        Math.cos(angle) * 0.06 * spec.size,
        -0.025,
      );
      flowerAnimations.push({ mesh: sepal, type: "petal" });
    }
    const rings = [
      { count: 8, length: 0.59, radius: 0.34, width: 0.4, start: -0.12, finish: 0.18, tilt: 0.1 },
      { count: 8, length: 0.44, radius: 0.27, width: 0.34, start: -0.26, finish: 0.28, tilt: 0.02 },
      { count: 7, length: 0.28, radius: 0.18, width: 0.26, start: -0.36, finish: 0.34, tilt: -0.08 },
      { count: 6, length: 0.17, radius: 0.08, width: 0.2, start: -0.42, finish: 0.4, tilt: -0.13 },
    ];
    for (let ring = 0; ring < rings.length; ring += 1) {
      const layer = rings[ring];
      for (let petalIndex = 0; petalIndex < layer.count; petalIndex += 1) {
        const angle = (petalIndex / layer.count) * Math.PI * 2 + ring * 0.43 + order * 0.6;
        const petal = addPetal(
          head,
          petalGeometry,
          petalMaterials[(petalIndex + ring) % petalMaterials.length],
          angle,
          layer.tilt + (Math.random() - 0.5) * 0.12,
          layer.length * spec.size,
          (layer.width + Math.random() * 0.025) * spec.size,
          1,
        );
        petal.userData.delay = 1.74 + ring * 0.12 + (petalIndex % 4) * 0.035;
        petal.userData.openRotationX = layer.finish;
        petal.userData.initialRotationX = layer.start;
        petal.userData.stage = spec.stage ?? 1;
        petal.userData.hinge.position.set(
          -Math.sin(angle) * layer.radius * spec.size,
          Math.cos(angle) * layer.radius * spec.size,
          ring * 0.04,
        );
        flowerAnimations.push({ mesh: petal, type: "petal" });
      }
    }
    const coreMaterial = new THREE.MeshPhysicalMaterial({
      color: palette[0],
      roughness: 0.84,
      sheen: 0.32,
      sheenColor: new THREE.Color(0x9f2d49),
      side: THREE.DoubleSide,
      vertexColors: true,
    });
    const receptacle = addMesh(
      head,
      createRoseReceptacleGeometry(),
      new THREE.MeshPhysicalMaterial({
        roughness: 0.86,
        sheen: 0.35,
        sheenColor: new THREE.Color(0x8f2740),
        vertexColors: true,
        side: THREE.DoubleSide,
      }),
      [0, 0, 0.16],
      [spec.size, spec.size, spec.size],
      true,
    );
    receptacle.receiveShadow = false;
    for (let spiral = 0; spiral < 8; spiral += 1) {
      const angle = spiral * 2.18 + order * 0.37;
      const inner = addPetal(
        head, petalGeometry, coreMaterial, angle, 0.25 + spiral * 0.018,
        (0.26 - spiral * 0.008) * spec.size, 0.18 * spec.size, 1,
      );
      inner.userData.delay = 2.16 + spiral * 0.045;
      inner.userData.initialRotationX = 0.25;
      inner.userData.openRotationX = 0.42;
      inner.userData.hinge.position.set(-Math.sin(angle) * 0.01, Math.cos(angle) * 0.01, 0.16);
      flowerAnimations.push({ mesh: inner, type: "petal" });
    }
  } else {
    const count = 6;
    for (let petalIndex = 0; petalIndex < count; petalIndex += 1) {
      const innerTulipPetal = spec.type === "tulip" && petalIndex >= 3;
      const angle = spec.type === "tulip"
        ? ((petalIndex % 3) / 3) * Math.PI * 2 + (innerTulipPetal ? Math.PI / 3 : 0) + order * 0.18
        : (petalIndex / count) * Math.PI * 2 + order * 0.41;
      const initialTilt = spec.type === "tulip" ? -0.08 : -0.04;
      const petal = addPetal(
        head,
        petalGeometry,
        petalMaterials[(petalIndex + spec.color) % petalMaterials.length],
        angle,
        initialTilt,
        (spec.type === "tulip" ? (innerTulipPetal ? 0.72 : 0.83) : 1.08) * spec.size * (0.94 + Math.random() * 0.12),
        (spec.type === "tulip" ? 0.57 : 0.62) * spec.size * (0.95 + Math.random() * 0.12),
        spec.type === "tulip" ? 0.96 : 1,
      );
      if (spec.type === "tulip") {
        petal.userData.initialAngleZ = angle * 0.84;
        petal.userData.openAngleZ = angle;
        petal.userData.hinge.rotation.z = angle * 0.84;
        const initialAngle = petal.userData.initialAngleZ;
        petal.userData.hinge.position.set(
          -Math.sin(initialAngle) * (innerTulipPetal ? 0.035 : 0.055),
          Math.cos(initialAngle) * (innerTulipPetal ? 0.035 : 0.055),
          innerTulipPetal ? 0.025 : 0,
        );
      } else if (spec.type === "lily") {
        petal.userData.hinge.position.set(-Math.sin(angle) * 0.055, Math.cos(angle) * 0.055, 0);
      }
      petal.userData.stage = spec.stage ?? 1;
      petal.userData.delay = spec.type === "tulip"
        ? 1.72 + (petalIndex % 3) * 0.08
        : 1.9 + (petalIndex % 3) * 0.07;
      petal.userData.openRotationX = spec.type === "tulip" ? (innerTulipPetal ? 0.18 : 0.32) : 0.24;
      flowerAnimations.push({ mesh: petal, type: "petal" });

      if (spec.type === "lily") {
        const stripePivot = new THREE.Group();
        stripePivot.rotation.z = angle;
        stripePivot.rotation.x = initialTilt;
        head.add(stripePivot);
        const stripeCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0.08, 0.045),
          new THREE.Vector3(0, 0.36, 0.065),
          new THREE.Vector3(0, 0.72, 0.045),
          new THREE.Vector3(0, 1.04, 0.015),
        ]);
        const stripe = addMesh(
          stripePivot,
          new THREE.TubeGeometry(stripeCurve, 16, 0.006, 5, false),
          new THREE.MeshStandardMaterial({ color: 0xd59a83, roughness: 0.72 }),
          [0, 0, 0],
          [0.001, 0.001, 0.001],
          false,
        );
        stripe.userData.delay = 2.35 + (petalIndex % 3) * 0.06;
        stripe.userData.openScale = new THREE.Vector3(1, 1, 1);
        flowerAnimations.push({ mesh: stripe, type: "stamen" });
      }
    }

    if (spec.type === "lily") {
        const pollen = new THREE.InstancedMesh(
          new THREE.SphereGeometry(0.009, 8, 6),
        new THREE.MeshPhysicalMaterial({ color: 0xd4a24c, roughness: 0.64, metalness: 0.08 }),
          30,
      );
      pollen.instanceMatrix.setUsage(THREE.StaticDrawUsage);
      const dummy = new THREE.Object3D();
      for (let pollenIndex = 0; pollenIndex < pollen.count; pollenIndex += 1) {
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.sqrt(Math.random()) * 0.065 * spec.size;
        dummy.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0.075 + Math.random() * 0.025);
        dummy.scale.setScalar(0.55 + Math.random() * 0.85);
        dummy.updateMatrix();
        pollen.setMatrixAt(pollenIndex, dummy.matrix);
        const tint = new THREE.Color().setHSL(0.09 + Math.random() * 0.05, 0.45 + Math.random() * 0.25, 0.45 + Math.random() * 0.3);
        pollen.setColorAt(pollenIndex, tint);
      }
      pollen.instanceMatrix.needsUpdate = true;
      if (pollen.instanceColor) pollen.instanceColor.needsUpdate = true;
      pollen.scale.setScalar(0.001);
      head.add(pollen);
      pollen.userData.delay = 2.55;
      flowerAnimations.push({ mesh: pollen, type: "center" });

      for (let stamenIndex = 0; stamenIndex < 6; stamenIndex += 1) {
        const angle = (stamenIndex / 6) * Math.PI * 2 + order * 0.2;
        const start = new THREE.Vector3(Math.cos(angle) * 0.035, Math.sin(angle) * 0.035, 0.045);
        const tip = new THREE.Vector3(
          Math.cos(angle) * 0.36 * spec.size,
          Math.sin(angle) * 0.36 * spec.size + 0.08 * spec.size,
          0.065 + Math.random() * 0.025,
        );
        const stamen = addMesh(
          head,
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
            start,
            new THREE.Vector3(start.x * 2, 0.16 * spec.size, start.z * 2),
            tip,
          ]), 12, 0.009, 5, false),
          goldMaterial,
          [0, 0, 0],
          [1, 0.001, 1],
          false,
        );
        stamen.userData.delay = 2.7 + stamenIndex * 0.025;
        stamen.userData.openScale = new THREE.Vector3(1, 1, 1);
        flowerAnimations.push({ mesh: stamen, type: "stamen" });
        const anther = addMesh(
          head,
          new THREE.CapsuleGeometry(0.027 * spec.size, 0.1 * spec.size, 3, 8),
          new THREE.MeshPhysicalMaterial({ color: 0xb88134, roughness: 0.7, metalness: 0.04 }),
          [tip.x, tip.y, tip.z],
          [0.75, 1.25, 0.75],
          false,
        );
        anther.rotation.z = Math.cos(angle) * 0.65;
        anther.rotation.x = Math.sin(angle) * 0.65;
        anther.scale.setScalar(0.001);
        anther.userData.delay = 2.8 + stamenIndex * 0.025;
        flowerAnimations.push({ mesh: anther, type: "center" });
      }
    } else {
      for (let filamentIndex = 0; filamentIndex < 3; filamentIndex += 1) {
        const angle = filamentIndex * (Math.PI * 2 / 3) + order * 0.23;
        const start = new THREE.Vector3(Math.cos(angle) * 0.012, Math.sin(angle) * 0.012, 0.045);
        const end = new THREE.Vector3(Math.cos(angle) * 0.065, Math.sin(angle) * 0.065, 0.115);
        const filament = addMesh(
          head,
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3([
              start,
              new THREE.Vector3(end.x * 0.4, end.y * 0.4, 0.085),
              end,
            ]),
            10,
            0.0035,
            5,
            false,
          ),
          new THREE.MeshStandardMaterial({ color: 0x74603a, roughness: 0.76 }),
          [0, 0, 0],
          [1, 0.001, 1],
          false,
        );
        filament.userData.delay = 2.62 + filamentIndex * 0.04;
        filament.userData.openScale = new THREE.Vector3(1, 1, 1);
        flowerAnimations.push({ mesh: filament, type: "stamen" });

        const anther = addMesh(
          head,
          new THREE.CapsuleGeometry(0.006, 0.028, 2, 6),
          new THREE.MeshPhysicalMaterial({ color: 0xc29a48, roughness: 0.72 }),
          [end.x, end.y, end.z],
          [0.8, 1, 0.8],
          false,
        );
        anther.rotation.x = Math.PI / 2;
        anther.rotation.z = angle;
        anther.scale.setScalar(0.001);
        anther.userData.delay = 2.68 + filamentIndex * 0.04;
        flowerAnimations.push({ mesh: anther, type: "center" });
      }
    }
  }

  plant.userData.stem = stem;
  plant.userData.head = head;
  plant.userData.height = height;
  plant.userData.headOffsetX = headOffsetX;
  plant.userData.headOffsetZ = headOffsetZ;
  plant.userData.growth = 0.001;
  plant.userData.type = spec.type;
  plant.userData.order = order;
  plant.userData.sway = order * 0.8;
  plant.userData.baseTilt = spec.tilt;
  stem.userData.delay = order * 0.14;
  flowerAnimations.push({ mesh: stem, type: "stem" });
  for (const animation of flowerAnimations.slice(animationStart)) {
    animation.mesh.userData.plantOrder = order;
  }

  return plant;
}

const plants = plantSpecs.map((spec, index) => buildFlower(spec, index));

function makeBouquetRibbon() {
  const group = new THREE.Group();
  group.position.set(0, 0, 0);
  flowerGroup.add(group);
  const satin = new THREE.MeshPhysicalMaterial({
    color: 0xe89ab0,
    roughness: 0.34,
    metalness: 0.04,
    clearcoat: 0.36,
    clearcoatRoughness: 0.3,
    sheen: 0.64,
    sheenRoughness: 0.36,
    sheenColor: new THREE.Color(0xffe0e8),
    side: THREE.DoubleSide,
  });
  const bandGeometry = new THREE.BufferGeometry();
  const bandPositions = [];
  const bandUvs = [];
  const bandIndices = [];
  const bandSegments = 96;
  const bandRows = 4;
  for (let row = 0; row <= bandRows; row += 1) {
    const v = row / bandRows;
    const y = 2.18 + (v - 0.5) * 0.25;
    const radius = 0.52 + (y - 1.48) * 0.72;
    for (let segment = 0; segment <= bandSegments; segment += 1) {
      const u = segment / bandSegments;
      const angle = u * Math.PI * 2;
      const ripple = 1 + 0.008 * Math.sin(angle * 8);
      bandPositions.push(Math.cos(angle) * radius * ripple, y, Math.sin(angle) * radius * ripple);
      bandUvs.push(u * 4, v);
    }
  }
  for (let row = 0; row < bandRows; row += 1) {
    for (let segment = 0; segment < bandSegments; segment += 1) {
      const a = row * (bandSegments + 1) + segment;
      const b = a + bandSegments + 1;
      bandIndices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  bandGeometry.setAttribute("position", new THREE.Float32BufferAttribute(bandPositions, 3));
  bandGeometry.setAttribute("uv", new THREE.Float32BufferAttribute(bandUvs, 2));
  bandGeometry.setIndex(bandIndices);
  bandGeometry.computeVertexNormals();
  const band = new THREE.Mesh(bandGeometry, satin);
  band.castShadow = true;
  band.receiveShadow = true;
  group.add(band);

  const bow = new THREE.Group();
  bow.position.set(0, 2.22, 1.28);
  group.add(bow);

  function addRibbonStrip(points, width) {
    const curve = new THREE.CatmullRomCurve3(points, true, "catmullrom", 0.35);
    const steps = 44;
    const across = 5;
    const positions = [];
    const uvs = [];
    const indices = [];
    for (let row = 0; row <= steps; row += 1) {
      const t = row / steps;
      const point = curve.getPointAt(t);
      const tangent = curve.getTangentAt(t);
      const side = new THREE.Vector3(-tangent.y, tangent.x, 0).normalize();
      const fullness = 0.85 + 0.15 * Math.sin(t * Math.PI * 2);
      for (let column = 0; column <= across; column += 1) {
        const u = column / across;
        const offset = (u - 0.5) * width * fullness;
        positions.push(
          point.x + side.x * offset,
          point.y + side.y * offset,
          point.z + 0.035 * Math.sin(u * Math.PI) * Math.sin(t * Math.PI * 3),
        );
        uvs.push(u, t);
      }
    }
    for (let row = 0; row < steps; row += 1) {
      for (let column = 0; column < across; column += 1) {
        const a = row * (across + 1) + column;
        const b = a + across + 1;
        indices.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const mesh = new THREE.Mesh(geometry, satin);
    mesh.castShadow = true;
    bow.add(mesh);
    return mesh;
  }

  const loopPoints = (side) => [
    new THREE.Vector3(0, 0.02, 0.04),
    new THREE.Vector3(side * 0.18, 0.26, 0.11),
    new THREE.Vector3(side * 0.5, 0.3, 0.03),
    new THREE.Vector3(side * 0.68, 0.17, -0.07),
    new THREE.Vector3(side * 0.53, 0.015, -0.11),
    new THREE.Vector3(side * 0.25, -0.015, -0.02),
  ];
  addRibbonStrip(loopPoints(-1), 0.13);
  addRibbonStrip(loopPoints(1), 0.13);
  addRibbonStrip([
    new THREE.Vector3(-0.07, -0.05, 0.07),
    new THREE.Vector3(-0.12, -0.22, 0.11),
    new THREE.Vector3(-0.2, -0.48, 0.08),
    new THREE.Vector3(-0.29, -0.67, 0.02),
  ], 0.12);
  addRibbonStrip([
    new THREE.Vector3(0.07, -0.05, 0.07),
    new THREE.Vector3(0.12, -0.22, 0.11),
    new THREE.Vector3(0.2, -0.46, 0.06),
    new THREE.Vector3(0.28, -0.63, -0.02),
  ], 0.12);
  const knot = addMesh(bow, new THREE.SphereGeometry(0.12, 18, 12), satin, [0, 0.045, 0.15], [1, 0.72, 0.55]);
  knot.rotation.z = Math.PI * 0.22;
  return group;
}

const bouquetRibbon = makeBouquetRibbon();
bouquetRibbon.scale.set(0.001, 0.001, 0.001);

function createKraftWrapper() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const context = canvas.getContext("2d");
  context.fillStyle = "#c3a779";
  context.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5200; i += 1) {
    const shade = Math.random() > 0.5 ? 1 : 0;
    context.strokeStyle = shade ? "rgba(251,222,171,0.15)" : "rgba(55,38,24,0.16)";
    context.lineWidth = Math.random() * 1.1 + 0.25;
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + (Math.random() - 0.5) * 5, y + 1 + Math.random() * 9);
    context.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  if ("colorSpace" in texture) {
    texture.colorSpace = THREE.SRGBColorSpace;
  } else {
    texture.encoding = THREE.sRGBEncoding;
  }
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 2);
  texture.anisotropy = 4;
  const material = new THREE.MeshStandardMaterial({
    color: 0xd9bd8e,
    map: texture,
    bumpMap: texture,
    bumpScale: 0.022,
    roughness: 0.94,
    metalness: 0,
    emissive: 0x37240f,
    emissiveIntensity: 0.16,
    side: THREE.DoubleSide,
  });
  const panelMaterial = new THREE.MeshStandardMaterial({
    color: 0xcdb184,
    map: texture,
    bumpMap: texture,
    bumpScale: 0.026,
    roughness: 0.96,
    metalness: 0,
    emissive: 0x37240f,
    emissiveIntensity: 0.12,
    side: THREE.DoubleSide,
  });
  const shadowMaterial = new THREE.MeshStandardMaterial({
    color: 0x846b4b,
    roughness: 0.98,
    side: THREE.DoubleSide,
  });
  const wrapper = new THREE.Group();
  const positions = [];
  const colors = [];
  const indices = [];
  const around = 96;
  const rows = 24;
  for (let row = 0; row <= rows; row += 1) {
    const v = row / rows;
    const y = 1.48 + v * 1.5;
    const baseRadius = 0.52 + v * 1.08;
    for (let segment = 0; segment <= around; segment += 1) {
      const u = segment / around;
      const angle = u * Math.PI * 2;
      const fold = 0.018 * Math.cos(angle * 12 + v * 2) + 0.008 * Math.sin(angle * 21 + v * 4);
      const radius = baseRadius + fold * (0.3 + v);
      const rimWave = v > 0.92 ? Math.sin(angle * 8 + 0.4) * 0.024 * ((v - 0.92) / 0.08) : 0;
      positions.push(Math.cos(angle) * radius, y + rimWave, Math.sin(angle) * radius);
      const shade = 0.9 + 0.1 * Math.sin(angle * 6 + v * 8) + (segment % 12 === 0 ? -0.04 : 0);
      colors.push(shade, shade * 0.99, shade * 0.95);
    }
  }
  for (let row = 0; row < rows; row += 1) {
    for (let segment = 0; segment < around; segment += 1) {
      const a = row * (around + 1) + segment;
      const b = a + around + 1;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const paper = new THREE.Mesh(geometry, material);
  paper.material.vertexColors = true;
  paper.castShadow = true;
  paper.receiveShadow = true;
  wrapper.add(paper);

  function addOverlappingPanel(startAngle, endAngle, foldOffset, tint) {
    const panelPositions = [];
    const panelColors = [];
    const panelUvs = [];
    const panelIndices = [];
    const panelRows = 22;
    const panelSegments = 44;
    for (let row = 0; row <= panelRows; row += 1) {
      const v = row / panelRows;
      const y = 1.55 + v * 1.48;
      const radius = 0.56 + v * 1.08;
      const lowerPoint = 0.09 + 0.05 * Math.cos(foldOffset);
      const panelV = lowerPoint + v * (1 - lowerPoint);
      for (let segment = 0; segment <= panelSegments; segment += 1) {
        const u = segment / panelSegments;
        const angle = startAngle + (endAngle - startAngle) * u;
        const crease = Math.cos((u * 5.2 + foldOffset) * Math.PI) * (0.018 + v * 0.022);
        const gather = Math.sin(angle * 7 + foldOffset) * 0.009;
        const panelRadius = radius + crease + gather + 0.028;
        const topRuffle = v > 0.91
          ? Math.sin(u * Math.PI * 5 + foldOffset) * 0.055 * ((v - 0.91) / 0.09)
          : 0;
        panelPositions.push(
          Math.cos(angle) * panelRadius,
          y + topRuffle,
          Math.sin(angle) * panelRadius,
        );
        const pleatShade = 0.83 + 0.1 * Math.cos((u * 5.2 + foldOffset) * Math.PI);
        panelColors.push(
          pleatShade * tint,
          pleatShade * tint * 0.94,
          pleatShade * tint * 0.85,
        );
        panelUvs.push(u * 1.5, panelV);
      }
    }
    for (let row = 0; row < panelRows; row += 1) {
      for (let segment = 0; segment < panelSegments; segment += 1) {
        const a = row * (panelSegments + 1) + segment;
        const b = a + panelSegments + 1;
        panelIndices.push(a, a + 1, b, a + 1, b + 1, b);
      }
    }
    const panelGeometry = new THREE.BufferGeometry();
    panelGeometry.setAttribute("position", new THREE.Float32BufferAttribute(panelPositions, 3));
    panelGeometry.setAttribute("color", new THREE.Float32BufferAttribute(panelColors, 3));
    panelGeometry.setAttribute("uv", new THREE.Float32BufferAttribute(panelUvs, 2));
    panelGeometry.setIndex(panelIndices);
    panelGeometry.computeVertexNormals();
    const panel = new THREE.Mesh(panelGeometry, panelMaterial);
    panel.material.vertexColors = true;
    panel.castShadow = true;
    panel.receiveShadow = true;
    wrapper.add(panel);

    for (const u of [0, 1]) {
      const angle = u === 0 ? startAngle : endAngle;
      const seamPoints = [];
      for (let row = 0; row <= 8; row += 1) {
        const v = row / 8;
        const radius = 0.56 + v * 1.08 + 0.04;
        seamPoints.push(new THREE.Vector3(
          Math.cos(angle) * radius,
          1.55 + v * 1.48 + (v > 0.91 ? Math.sin(foldOffset) * 0.035 : 0),
          Math.sin(angle) * radius,
        ));
      }
      const seam = new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seamPoints), 20, 0.009, 5, false),
        shadowMaterial,
      );
      seam.castShadow = true;
      wrapper.add(seam);
    }
  }

  addOverlappingPanel(Math.PI * 0.14, Math.PI * 0.54, 0.25, 1);
  addOverlappingPanel(Math.PI * 0.48, Math.PI * 0.86, 1.1, 0.91);

  const seam = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.44, 1.53, 0.38),
        new THREE.Vector3(-0.53, 1.95, 0.54),
        new THREE.Vector3(-0.66, 2.43, 0.75),
        new THREE.Vector3(-0.78, 2.95, 0.94),
      ]),
      36,
      0.018,
      5,
      false,
    ),
    new THREE.MeshStandardMaterial({ color: 0x846f50, roughness: 0.95 }),
  );
  seam.castShadow = true;
  wrapper.add(seam);
  wrapper.scale.setScalar(0.001);
  flowerGroup.add(wrapper);
  return wrapper;
}

const kraftWrapper = createKraftWrapper();

function createParticles() {
  const count = 150;
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const particleData = [];
  const colorset = [new THREE.Color(0xffd2de), new THREE.Color(0xf6b477), new THREE.Color(0xe6a6f7)];

  for (let i = 0; i < count; i += 1) {
    const radius = 2.4 + Math.random() * 5.2;
    const angle = Math.random() * Math.PI * 2;
    const y = Math.random() * 8.2 - 0.3;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = Math.sin(angle) * radius - 0.2;
    const color = colorset[i % colorset.length];
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
    sizes[i] = 0.024 + Math.random() * 0.042;
    particleData.push({
      angle,
      radius,
      baseY: y,
      speed: 0.08 + Math.random() * 0.2,
      drift: 0.06 + Math.random() * 0.15,
      phase: Math.random() * Math.PI * 2,
    });
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1));
  const material = new THREE.PointsMaterial({
    size: 0.055,
    vertexColors: true,
    transparent: true,
    opacity: 0.7,
    sizeAttenuation: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geometry, material);
  scene.add(points);
  return { points, particleData };
}

const particles = createParticles();

function createFlyingPetals() {
  const materialColors = [0xd93e70, 0xf3a2ba, 0xd78ec5, 0xffe0e8];
  const falling = [];
  for (let i = 0; i < 14; i += 1) {
    const material = new THREE.MeshStandardMaterial({
      color: materialColors[i % materialColors.length],
      roughness: 0.45,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const mesh = new THREE.Mesh(createPetalGeometry("rose"), material);
    mesh.scale.set(0.21, 0.21, 0.21);
    mesh.visible = false;
    scene.add(mesh);
    falling.push({
      mesh,
      phase: Math.random() * Math.PI * 2,
      radius: 0.55 + Math.random() * 1.25,
      speed: 0.12 + Math.random() * 0.18,
      spin: (Math.random() - 0.5) * 1.4,
      offset: Math.random() * 6,
    });
  }
  return falling;
}

const fallingPetals = createFlyingPetals();

let opened = false;
let openingTimeline = null;

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const pixelRatio = Math.min(window.devicePixelRatio, width < 620 ? 1.35 : 1.75);
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.fov = width < 620 ? 45 : width < 960 ? 36 : 34;
  if (!opened) {
    camera.position.set(0, defaultCamera.y, width < 620 ? 16.2 : defaultCamera.z);
  }
  camera.updateProjectionMatrix();
}

window.addEventListener("resize", resize);
resize();

let completed = false;
const clock = new THREE.Clock();

function animatePlants(time) {
  plants.forEach((plant) => {
    const phase = time * 0.72 + plant.userData.sway;
    const amplitude = motion.matches ? 0 : completed ? 0.018 : 0.012;
    plant.rotation.z = plant.userData.baseTilt + Math.sin(phase) * amplitude;
    plant.rotation.x = Math.cos(phase * 0.72) * amplitude * 0.5;
  });
}

function animateParticles(delta, elapsed) {
  const positionAttribute = particles.points.geometry.attributes.position;
  for (let i = 0; i < particles.particleData.length; i += 1) {
    const particle = particles.particleData[i];
    particle.angle += delta * particle.drift * 0.12;
    const fallOffset = (elapsed * particle.speed) % 8.4;
    positionAttribute.array[i * 3] = Math.cos(particle.angle) * particle.radius + Math.sin(elapsed * 0.45 + particle.phase) * 0.12;
    positionAttribute.array[i * 3 + 1] = ((particle.baseY - fallOffset + 8.4) % 8.4) - 0.3;
    positionAttribute.array[i * 3 + 2] = Math.sin(particle.angle) * particle.radius - 0.2;
  }
  positionAttribute.needsUpdate = true;

  if (!opened) return;
  fallingPetals.forEach((petal) => {
    if (!petal.mesh.visible) return;
    const cycle = (elapsed * petal.speed + petal.offset) % 4.5;
    const angle = petal.phase + elapsed * 0.14;
    petal.mesh.position.set(
      Math.cos(angle) * petal.radius + Math.sin(elapsed * 0.8 + petal.offset) * 0.22,
      4.5 - cycle,
      Math.sin(angle) * petal.radius * 0.38 + 0.28,
    );
    petal.mesh.rotation.set(
      elapsed * petal.spin,
      angle,
      Math.sin(elapsed * 0.7 + petal.phase) * 0.35,
    );
    petal.mesh.material.opacity = cycle < 0.45 ? cycle * 1.6 : Math.max(0.24, 0.7 - cycle * 0.08);
  });
}

function updateEmblemEngraving() {
  boxGroup.updateWorldMatrix(true, false);
  const center = boxGroup.localToWorld(new THREE.Vector3(1.35, 1.17, 1.49));
  const right = boxGroup.localToWorld(new THREE.Vector3(1.77, 1.17, 1.49));
  const left = boxGroup.localToWorld(new THREE.Vector3(0.93, 1.17, 1.49));
  const top = boxGroup.localToWorld(new THREE.Vector3(1.35, 1.59, 1.49));
  const bottom = boxGroup.localToWorld(new THREE.Vector3(1.35, 0.75, 1.49));
  center.project(camera);
  right.project(camera);
  left.project(camera);
  top.project(camera);
  bottom.project(camera);

  if (center.z < -1 || center.z > 1) {
    emblemEngraving.style.display = "none";
    return;
  }

  const centerX = (center.x * 0.5 + 0.5) * window.innerWidth;
  const centerY = (0.5 - center.y * 0.5) * window.innerHeight;
  const width = Math.hypot(right.x - left.x, right.y - left.y) * window.innerWidth * 0.5;
  const height = Math.hypot(top.x - bottom.x, top.y - bottom.y) * window.innerHeight * 0.5;
  if (width < 8 || height < 8) {
    emblemEngraving.style.display = "none";
    return;
  }
  emblemEngraving.style.display = "block";
  emblemEngraving.style.left = `${centerX - width / 2}px`;
  emblemEngraving.style.top = `${centerY - height / 2}px`;
  emblemEngraving.style.width = `${width}px`;
  emblemEngraving.style.height = `${height}px`;
}

function render() {
  window.requestAnimationFrame(render);
  const delta = Math.min(clock.getDelta(), 0.04);
  const elapsed = clock.elapsedTime;
  if (completed) {
    if (!motion.matches) {
      glow.intensity = 6 + Math.sin(elapsed * 0.72) * 0.16;
    }
  } else if (!opened) {
    boxGroup.position.y = motion.matches ? 0 : Math.sin(elapsed * 0.9) * 0.025;
    boxGroup.rotation.y = motion.matches ? 0 : Math.sin(elapsed * 0.34) * 0.012;
  }
  camera.lookAt(cameraTarget);
  updateEmblemEngraving();
  animatePlants(elapsed);
  if (!motion.matches) animateParticles(delta, elapsed);
  renderer.render(scene, camera);
}

function clearOpeningTimeline() {
  gsap.killTweensOf(intro);
  gsap.killTweensOf(camera.position);
  gsap.killTweensOf(camera);
  gsap.killTweensOf(boxGroup.position);
  gsap.killTweensOf(boxGroup.rotation);
  gsap.killTweensOf(boxParts.lidPivot.rotation);
  gsap.killTweensOf(boxParts.bow.scale);
  gsap.killTweensOf(boxParts.ribbonFront.scale);
  gsap.killTweensOf(boxParts.ribbonTop.scale);
  gsap.killTweensOf(glow);
  gsap.killTweensOf(floorGlow.material);
  gsap.killTweensOf(flowerGroup.scale);
  gsap.killTweensOf(bouquetRibbon.scale);
  gsap.killTweensOf(kraftWrapper.scale);
  gsap.killTweensOf(flowerAnimations.map((item) => item.mesh.scale));
  gsap.killTweensOf(fallingPetals.map((petal) => petal.mesh.material));
  plants.forEach((plant) => {
    gsap.killTweensOf(plant.userData.stem.scale);
    gsap.killTweensOf(plant.userData.head.position);
  });
}

function resetExperience() {
  clearOpeningTimeline();
  openingTimeline = null;
  opened = false;
  completed = false;
  intro.classList.remove("is-opening");
  button.disabled = false;
  replay.hidden = true;
  openingStatus.hidden = true;
  soundNote.classList.remove("is-hidden");
  headline.textContent = "Maybe they’re not real flowers…";
  eyebrow.textContent = "A GIFT, MADE WITH LOVE";
  subhead.textContent = "But every petal was made with love, just for you.";
  intro.classList.remove("is-final");
  gsap.set(intro, { opacity: 1, y: 0 });

  boxParts.lidPivot.rotation.x = 0;
  boxParts.bow.rotation.set(0, 0, 0);
  boxGroup.position.set(0, 0, 0);
  boxGroup.rotation.set(0, 0, 0);
  boxParts.bow.scale.setScalar(1);
  boxParts.ribbonFront.scale.set(1, 1, 1);
  boxParts.ribbonTop.scale.set(1, 1, 1);
  glow.intensity = 0;
  floorGlow.material.opacity = 0;
  flowerGroup.scale.setScalar(1);
  bouquetRibbon.scale.set(0.001, 0.001, 0.001);
  kraftWrapper.scale.setScalar(0.001);
  camera.position.set(0, window.innerWidth < 620 ? 3.55 : defaultCamera.y, window.innerWidth < 620 ? 16.2 : defaultCamera.z);
  cameraTarget.set(0, 2.05, 0);
  plants.forEach((plant) => {
    plant.userData.growth = 0.001;
    plant.userData.stem.scale.setScalar(0.001);
    plant.userData.head.position.set(0, 0, 0);
  });
  flowerAnimations.forEach(({ mesh, type }) => {
    mesh.visible = true;
    mesh.scale.set(0.001, 0.001, 0.001);
    if (type === "leaf") mesh.position.set(0, 0, 0);
    if (type === "petal") {
      mesh.userData.hinge.rotation.x = mesh.userData.initialRotationX;
      mesh.userData.hinge.rotation.z = mesh.userData.initialAngleZ;
      mesh.rotation.z = 0;
    }
    if (mesh.material && mesh.material.transparent && mesh !== flowerGroup) {
      mesh.material.opacity = 1;
    }
  });
  fallingPetals.forEach(({ mesh }) => {
    mesh.visible = false;
    mesh.material.opacity = 0;
  });
  boxGroup.visible = true;
}

function playOpening() {
  if (opened) return;
  opened = true;
  completed = false;
  gsap.ticker.wake();
  button.disabled = true;
  openingStatusText.textContent = "Your garden is beginning to bloom";
  openingStatus.hidden = false;
  intro.classList.add("is-opening");
  soundNote.classList.add("is-hidden");
  fallingPetals.forEach(({ mesh }) => {
    mesh.visible = true;
    mesh.material.opacity = 0;
  });

  const duration = motion.matches ? 0.6 : 1;
  const timeline = gsap.timeline({ defaults: { ease: "power3.inOut" } });
  openingTimeline = timeline;
  timeline
    .to(intro, { opacity: 0, y: -22, duration: 0.65, ease: "power2.inOut" }, 0)
    .to(boxGroup.position, { y: 0, duration: 0.65, ease: "sine.out" }, 0)
    .to(boxGroup.rotation, { y: 0, duration: 0.65, ease: "sine.out" }, 0)
    .to(boxParts.bow.rotation, { z: 0.08, duration: 0.22, ease: "sine.out" }, 0.02)
    .to(boxParts.lidPivot.rotation, { x: -Math.PI * 0.72, duration: duration * 1.45 }, 0.12)
    .to(boxParts.bow.scale, { x: 0.001, y: 0.001, z: 0.001, duration: 0.45, ease: "power2.in" }, 0.14)
    .to(boxParts.ribbonFront.scale, { x: 0.001, y: 1, z: 1, duration: 0.34, ease: "power2.in" }, 0.16)
    .to(boxParts.ribbonTop.scale, { x: 0.001, y: 1, z: 1, duration: 0.34, ease: "power2.in" }, 0.16)
    .to(glow, { intensity: 15, duration: 0.85, ease: "sine.out" }, 0.33)
    .to(floorGlow.material, { opacity: 0.045, duration: 1.05, ease: "sine.out" }, 0.4)
    .to(camera.position, {
      x: 0,
      y: 4.5,
      z: 14.6,
      duration: motion.matches ? 1.3 : 2.1,
      ease: "power2.inOut",
    }, 0.34);

  const reveal = { amount: 0 };
  timeline.to(reveal, {
    amount: 1,
    duration: motion.matches ? 3 : 4.2,
    ease: "none",
    onUpdate: () => {
      const progress = reveal.amount;
      for (const plant of plants) {
        const stagger = plant.userData.order * 0.009;
        const localGrowth = THREE.MathUtils.clamp((progress - stagger) / 0.66, 0, 1);
        const easedGrowth = 1 - Math.pow(1 - localGrowth, 2.2);
        plant.userData.growth = easedGrowth;
        plant.userData.stem.scale.setScalar(Math.max(0.001, easedGrowth));
        plant.userData.head.position.set(
          plant.userData.headOffsetX * easedGrowth,
          plant.userData.height * easedGrowth,
          plant.userData.headOffsetZ * easedGrowth,
        );
      }

      for (const { mesh, type } of flowerAnimations) {
        if (type === "stem") continue;
        if (type === "leaf") {
          const plant = plants[mesh.userData.order];
          const leafProgress = THREE.MathUtils.clamp(
            (plant.userData.growth - mesh.userData.anchor + 0.08) / 0.2,
            0,
            1,
          );
          mesh.position.copy(mesh.userData.basePosition).multiplyScalar(plant.userData.growth);
          const leafScale = mesh.userData.openScale;
          const leafEase = 1 - Math.pow(1 - leafProgress, 2);
          mesh.scale.set(
            leafScale.x * leafEase,
            leafScale.y * leafEase,
            leafScale.z * leafEase,
          );
          continue;
        }
        const plantStagger = (mesh.userData.plantOrder ?? 0) * 0.006;
        const localBloom = THREE.MathUtils.clamp(
          (progress - (mesh.userData.delay ?? 1) / 4.1 - plantStagger) / 0.18,
          0,
          1,
        );
        const easedBloom = 1 - Math.pow(1 - localBloom, 2);
        if (type === "petal") {
          const target = mesh.userData.openScale;
          const stage = mesh.userData.stage ?? 1;
          mesh.scale.set(
            target.x * easedBloom * stage,
            target.y * easedBloom * stage,
            target.z * easedBloom,
          );
          mesh.userData.hinge.rotation.x =
            mesh.userData.initialRotationX +
            (mesh.userData.openRotationX - mesh.userData.initialRotationX) * easedBloom;
          mesh.userData.hinge.rotation.z =
            mesh.userData.initialAngleZ +
            (mesh.userData.openAngleZ - mesh.userData.initialAngleZ) * easedBloom;
          mesh.rotation.z = -0.045 * easedBloom;
        } else if (type === "leaf" || type === "stamen") {
          const scale = mesh.userData.openScale;
          mesh.scale.set(scale.x * easedBloom, scale.y * easedBloom, scale.z * easedBloom);
        } else {
          mesh.scale.setScalar(Math.max(0.001, easedBloom * easedBloom));
        }
      }
    },
  }, 0.65);

  timeline
    .to(kraftWrapper.scale, { x: 1, y: 1, z: 1, duration: 1.2, ease: "power2.out" }, 1.05)
    .to(bouquetRibbon.scale, { x: 1, y: 1, z: 1, duration: 0.82, ease: "elastic.out(1, 0.58)" }, 3.45)
    .to(camera.position, {
      x: 0,
      y: window.innerWidth < 620 ? 4.45 : finalCamera.y,
      z: window.innerWidth < 620 ? 17.8 : finalCamera.z,
      duration: motion.matches ? 0.7 : 1.35,
      ease: "sine.inOut",
    }, 3.85)
    .to(cameraTarget, { y: window.innerWidth < 620 ? 2.2 : 2.55, duration: motion.matches ? 0.7 : 1.2, ease: "sine.inOut" }, 3.85)
    .to(glow, { intensity: 6, duration: 1.2, ease: "sine.inOut" }, 3.85)
    .call(() => {
      completed = true;
      openingStatus.hidden = true;
      intro.classList.add("is-final");
      headline.textContent = "Some flowers may fade, but the love behind them never will.";
      eyebrow.textContent = "WITH LOVE, ALWAYS";
      subhead.textContent = "Made with love, just for you.";
      intro.classList.remove("is-opening");
      replay.hidden = false;
    }, null, 5.25);
  timeline.fromTo(
    intro,
    { opacity: 0, y: 12 },
    { opacity: 1, y: 0, duration: 0.72, ease: "power2.out" },
    5.25,
  );
  timeline.play(0);
}

button.addEventListener("click", playOpening);
replayButton.addEventListener("click", () => {
  resetExperience();
});
canvas.addEventListener("click", () => {
  if (!opened) playOpening();
});

function resumeExperience() {
  if (document.visibilityState !== "visible") return;
  gsap.ticker.wake();
  if (opened && !completed && openingTimeline?.paused()) {
    openingTimeline.resume();
  }
}

document.addEventListener("visibilitychange", resumeExperience);
window.addEventListener("focus", resumeExperience);

function start() {
  gsap.ticker.wake();
  loading.classList.add("is-hidden");
  if (!motion.matches && document.visibilityState === "visible") {
    gsap.fromTo(
      intro,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 1.4, delay: 0.3, ease: "power2.out" },
    );
  } else {
    gsap.set(intro, { opacity: 1, y: 0 });
  }
  gsap.fromTo(boxGroup.position, { y: -0.22 }, { y: 0, duration: 1.8, ease: "elastic.out(1, 0.5)" });
  render();
}

if (renderer.capabilities.isWebGL2 || renderer.capabilities.isWebGL) {
  start();
} else {
  loading.textContent = "This little garden needs WebGL to bloom.";
}
