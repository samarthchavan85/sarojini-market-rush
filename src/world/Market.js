
import * as THREE from 'three';

const materials = {};

function mat(color, roughness = 0.9) {
  const key = `${color}-${roughness}`;

  if (!materials[key]) {
    materials[key] = new THREE.MeshStandardMaterial({
      color,
      roughness
    });
  }

  return materials[key];
}

function box(parent, x, y, z, sx, sy, sz, material, cast = false) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(sx, sy, sz),
    material
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  parent.add(mesh);

  return mesh;
}

function groundPlane(scene, x, z, width, depth, color, y = 0.005) {
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    mat(color)
  );

  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, y, z);
  scene.add(mesh);

  return mesh;
}

function makeSign(parent, text, color, x, y, z, width = 3.2) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  parent.add(group);

  box(group, 0, 0, 0, width, 0.72, 0.13, mat(color));

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;

  const ctx = canvas.getContext('2d');
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = '#fff9e9';
  ctx.font = 'bold 48px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 65, 480);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 0.94, 0.62),
    new THREE.MeshBasicMaterial({ map: texture })
  );

  sign.position.z = 0.075;
  group.add(sign);

  return group;
}

function createStall(scene, x, z, palette, label) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  scene.add(g);

  const wood = mat('#96603d');
  const dark = mat('#50382b');

  box(g, 0, 0.65, 0, 3.4, 1.3, 1.6, wood);
  box(g, 0, 1.36, 0, 3.55, 0.12, 1.72, mat('#d7b58a'));

  for (let i = 0; i < 8; i++) {
    const cloth = box(
      g,
      -1.25 + i * 0.36,
      2.02,
      -0.25,
      0.32,
      0.9,
      0.06,
      mat(palette[i % palette.length])
    );

    cloth.rotation.z = i % 2 ? 0.06 : -0.06;

    box(
      g,
      -1.25 + i * 0.36,
      2.52,
      -0.25,
      0.035,
      0.1,
      0.035,
      dark
    );
  }

  box(g, 0, 2.72, 0, 3.9, 0.12, 2.15, mat(palette[0]));
  box(g, 0, 2.83, 0, 0.08, 0.3, 2.15, mat(palette[1]));

  makeSign(g, label, '#333d34', 0, 3.25, 0.83, 3.4);

  return g;
}

// Upgraded permanent shop design.
function createShop(scene, x, z, label, color, rotation = 0) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotation;
  scene.add(group);

  const wall = mat(color);
  const trim = mat('#e8d4b1');
  const dark = mat('#403d38');
  const glass = mat('#91aaa5', 0.35);

  const accentColours = [
    '#b84f4a',
    '#47758b',
    '#547b59',
    '#a36b8d',
    '#bd8745',
    '#59616e'
  ];

  const hash = [...label].reduce(
    (total, character) => total + character.charCodeAt(0),
    0
  );

  const accent = mat(accentColours[hash % accentColours.length]);

  // Main shop walls.
  box(group, -3.38, 2.6, 0, 0.44, 5.2, 5.2, wall);
  box(group, 3.38, 2.6, 0, 0.44, 5.2, 5.2, wall);
  box(group, 0, 2.6, -2.38, 6.8, 5.2, 0.44, wall);

  // Front facade pillars and upper wall.
  box(group, -2.85, 2.6, 2.38, 0.55, 5.2, 0.44, wall);
  box(group, 3.05, 2.6, 2.38, 0.55, 5.2, 0.44, wall);
  box(group, 0, 4.72, 2.38, 5.3, 0.96, 0.44, wall);

  // Raised base and facade trim.
  box(group, 0, 0.16, 2.45, 6.1, 0.24, 0.22, trim);
  box(group, 0, 3.12, 2.48, 5.9, 0.13, 0.16, accent);

  // Entrance door and frame.
  box(group, -1.75, 1.48, 2.42, 1.45, 2.95, 0.12, dark);

  box(group, -2.5, 1.48, 2.51, 0.12, 3.05, 0.16, trim);
  box(group, -1.0, 1.48, 2.51, 0.12, 3.05, 0.16, trim);
  box(group, -1.75, 2.98, 2.51, 1.6, 0.12, 0.16, trim);

  // Door glass panel and handle.
  box(group, -1.75, 1.65, 2.51, 1.05, 2.35, 0.035, glass);
  box(group, -1.22, 1.45, 2.57, 0.055, 0.42, 0.07, mat('#d6c49e'));

  // Large shop display window.
  box(group, 1.0, 1.65, 2.42, 2.45, 2.45, 0.12, glass);

  // Window frame.
  box(group, 1.0, 2.9, 2.51, 2.6, 0.12, 0.12, trim);
  box(group, 1.0, 0.42, 2.51, 2.6, 0.12, 0.12, trim);
  box(group, -0.3, 1.65, 2.51, 0.12, 2.5, 0.12, trim);
  box(group, 2.3, 1.65, 2.51, 0.12, 2.5, 0.12, trim);
  box(group, 1.0, 1.65, 2.53, 0.07, 2.35, 0.06, trim);

  // Interior display shelf.
  box(group, 1.0, 0.9, 1.95, 2.1, 0.09, 0.65, dark);

  // Folded clothes displayed inside the window.
  const displayColours = [
    '#e85d75',
    '#e7b84e',
    '#548e9c',
    '#8b70a8'
  ];

  for (let i = 0; i < 4; i++) {
    box(
      group,
      0.25 + i * 0.48,
      1.18,
      1.95,
      0.38,
      0.42,
      0.38,
      mat(displayColours[i])
    );
  }

  // Shop awning.
  box(group, 0, 3.62, 3.0, 6.6, 0.2, 1.25, accent);

  for (let i = 0; i < 7; i++) {
    box(
      group,
      -2.7 + i * 0.9,
      3.49,
      3.62,
      0.08,
      0.35,
      0.12,
      mat(i % 2 ? '#f3e0bd' : '#b84f4a')
    );
  }

  // Awning support brackets.
  for (const side of [-1, 1]) {
    box(group, side * 2.9, 3.28, 2.95, 0.09, 0.65, 0.09, dark);
  }

  // Small exterior lights.
  for (const side of [-1, 1]) {
    box(group, side * 2.3, 4.35, 2.62, 0.38, 0.12, 0.2, dark);
    box(group, side * 2.3, 4.23, 2.68, 0.2, 0.08, 0.12, mat('#f5d99a'));
  }

  // Shop signboard.
  box(group, 0, 5.55, 2.65, 6.9, 0.95, 0.18, dark);
  makeSign(
    group,
    label,
    accentColours[hash % accentColours.length],
    0,
    5.55,
    2.78,
    6.8
  );

  // Decorative signboard border.
  box(group, 0, 6.04, 2.75, 6.95, 0.07, 0.08, trim);
  box(group, 0, 5.06, 2.75, 6.95, 0.07, 0.08, trim);

  return group;
}

function createTree(scene, x, z, scale = 1) {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(
      0.16 * scale,
      0.23 * scale,
      2.4 * scale,
      7
    ),
    mat('#75513a')
  );

  trunk.position.set(x, 1.2 * scale, z);
  scene.add(trunk);

  const leaves = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1.5 * scale, 0),
    mat('#54865c')
  );

  leaves.position.set(x, 3 * scale, z);
  scene.add(leaves);
}

function createRoad(scene, x, z, width, depth) {
  groundPlane(scene, x, z, width, depth, '#77736b', 0.012);
}

function createStreetLamp(scene, x, z) {
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.08, 4.5, 7),
    mat('#454943')
  );

  pole.position.set(x, 2.25, z);
  scene.add(pole);

  box(scene, x + 0.35, 4.35, z, 0.8, 0.08, 0.08, mat('#454943'));

  const lamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.23, 8, 6),
    mat('#f3df9c')
  );

  lamp.position.set(x + 0.7, 4.2, z);
  scene.add(lamp);
}

function createClothesRack(scene, x, z, rotation = 0) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotation;
  scene.add(group);

  const metal = mat('#45494a');
  const colours = [
    '#e85d75', '#f4b942', '#48a9a6',
    '#5b70bd', '#d8d2bd', '#a56ac6'
  ];

  box(group, 0, 1.9, 0, 3.2, 0.08, 0.08, metal);

  for (const side of [-1, 1]) {
    box(group, side * 1.4, 0.95, 0, 0.08, 1.9, 0.08, metal);
    box(group, side * 1.4, 0.12, 0, 0.55, 0.08, 0.55, metal);
  }

  for (let i = 0; i < colours.length; i++) {
    const cloth = box(
      group,
      -1.15 + i * 0.46,
      1.35,
      0.08,
      0.39,
      1.05,
      0.06,
      mat(colours[i])
    );

    cloth.rotation.z = (i % 2 ? 1 : -1) * 0.035;
  }

  return group;
}

export class Market {
  constructor(scene) {
    this.scene = scene;

    this.stalls = [];
    this.buildings = [];
    this.placementObstacles = [];

    this.playerStall = null;
    this.playerStallPlaced = false;
    this.playerStallOpen = false;

    this.placementActive = false;
    this.placementRotation = 0;

    this.worldLimit = 70;

    this.build();
    this.createPlayerStall();
  }

  addObstacle(x, z, halfX, halfZ) {
    this.placementObstacles.push({
      x,
      z,
      halfX,
      halfZ
    });
  }

  createPlayerStall() {
    this.playerStall = createStall(
      this.scene,
      0,
      0,
      ['#e85d75', '#f4b942', '#48a9a6'],
      'YOUR STREET STALL'
    );

    this.playerStall.visible = false;

    this.playerStall.userData.isPlayerStall = true;
    this.playerStall.userData.isLicensed = false;
    this.playerStall.userData.isPlacementPreview = false;
    this.playerStall.userData.isOpen = false;
  }

  beginPlayerStallPlacement(x = 0, z = 0) {
    if (
      !this.playerStall ||
      this.playerStallPlaced ||
      this.placementActive
    ) {
      return false;
    }

    this.placementActive = true;
    this.placementRotation = this.playerStall.rotation.y;

    this.playerStall.position.set(x, 0, z);
    this.playerStall.rotation.y = this.placementRotation;
    this.playerStall.visible = true;

    this.playerStall.userData.isPlacementPreview = true;

    return true;
  }

  movePlayerStallPreview(x, z) {
    if (!this.placementActive || !this.playerStall) {
      return false;
    }

    const limit = this.worldLimit - 3;

    this.playerStall.position.x = THREE.MathUtils.clamp(
      x,
      -limit,
      limit
    );

    this.playerStall.position.z = THREE.MathUtils.clamp(
      z,
      -limit,
      limit
    );

    return this.isValidPlayerStallPosition(
      this.playerStall.position.x,
      this.playerStall.position.z,
      this.placementRotation
    );
  }

  rotatePlayerStallPreview(angle = Math.PI / 4) {
    if (!this.placementActive || !this.playerStall) {
      return false;
    }

    this.placementRotation += angle;
    this.playerStall.rotation.y = this.placementRotation;

    return this.isValidPlayerStallPosition(
      this.playerStall.position.x,
      this.playerStall.position.z,
      this.placementRotation
    );
  }

  isValidPlayerStallPosition(x, z, rotation = this.placementRotation) {
    if (!this.playerStall) return false;

    const cos = Math.abs(Math.cos(rotation));
    const sin = Math.abs(Math.sin(rotation));

    const halfX = cos * 1.95 + sin * 1.075;
    const halfZ = sin * 1.95 + cos * 1.075;

    if (
      x - halfX < -this.worldLimit ||
      x + halfX > this.worldLimit ||
      z - halfZ < -this.worldLimit ||
      z + halfZ > this.worldLimit
    ) {
      return false;
    }

    // Permanent stall collision.
    for (const stall of this.stalls) {
      const dx = Math.abs(x - stall.position.x);
      const dz = Math.abs(z - stall.position.z);

      if (
        dx < halfX + 1.95 &&
        dz < halfZ + 1.075
      ) {
        return false;
      }
    }

    // Building and shop collision.
    for (const obstacle of this.placementObstacles) {
      const dx = Math.abs(x - obstacle.x);
      const dz = Math.abs(z - obstacle.z);

      if (
        dx < halfX + obstacle.halfX &&
        dz < halfZ + obstacle.halfZ
      ) {
        return false;
      }
    }

    // Open streets, lanes and pedestrian areas remain valid.
    return true;
  }

  confirmPlayerStallPlacement(licensed = false) {
    if (!this.placementActive || !this.playerStall) {
      return false;
    }

    const position = this.playerStall.position;

    if (!this.isValidPlayerStallPosition(
      position.x,
      position.z,
      this.placementRotation
    )) {
      return false;
    }

    this.placementActive = false;
    this.playerStallPlaced = true;
    this.playerStallOpen = false;

    this.playerStall.visible = true;
    this.playerStall.userData.isPlacementPreview = false;
    this.playerStall.userData.isLicensed = licensed;
    this.playerStall.userData.isOpen = false;

    return true;
  }

  cancelPlayerStallPlacement() {
    if (!this.placementActive || !this.playerStall) {
      return false;
    }

    this.placementActive = false;
    this.playerStall.visible = false;
    this.playerStall.userData.isPlacementPreview = false;

    return true;
  }

  openPlayerStall(licensed = false) {
    if (
      !this.playerStall ||
      !this.playerStallPlaced ||
      this.placementActive ||
      this.playerStallOpen
    ) {
      return false;
    }

    this.playerStallOpen = true;
    this.playerStall.visible = true;

    this.playerStall.userData.isOpen = true;
    this.playerStall.userData.isLicensed = licensed;

    return true;
  }

  closePlayerStall() {
    if (
      !this.playerStall ||
      !this.playerStallPlaced ||
      !this.playerStallOpen ||
      this.placementActive
    ) {
      return false;
    }

    this.playerStallOpen = false;

    // A closed stall remains physically present in the market.
    this.playerStall.visible = true;
    this.playerStall.userData.isOpen = false;

    return true;
  }

  build() {
    // Overall market footprint. X runs west/east; negative Z is north.
    groundPlane(this.scene, 0, 0, 140, 130, '#c8b99a', -0.04);

    // Perimeter roads.
    createRoad(this.scene, 0, -63, 140, 6);
    createRoad(this.scene, 0, 63, 140, 6);
    createRoad(this.scene, -68, 0, 6, 126);
    createRoad(this.scene, 68, 0, 6, 126);

    // Main cross roads and internal lanes.
    createRoad(this.scene, 0, -8, 130, 5.5);
    createRoad(this.scene, 0, 57, 130, 5.5);
    createRoad(this.scene, -57, 0, 4.5, 120);
    createRoad(this.scene, -32, -1, 4.2, 112);
    createRoad(this.scene, -4, -1, 4.0, 112);
    createRoad(this.scene, 39, -1, 4.5, 112);
    createRoad(this.scene, 59, -1, 4.0, 112);

    // Short connecting passages.
    createRoad(this.scene, -18, -29, 34, 3.2);
    createRoad(this.scene, 18, -29, 34, 3.2);
    createRoad(this.scene, 16, 19, 48, 3.2);
    createRoad(this.scene, -10, 39, 40, 3.2);

    const shopColours = [
      '#d9a77f', '#e4c18f', '#c68f81',
      '#9eaf91', '#d4b4a0', '#c4a6c9'
    ];

    const shopLabels = [
      'FASHION HOUSE', 'DENIM & CO', 'STYLE POINT',
      'EXPORT WEAR', 'BARGAIN SHOP', 'ACCESSORIES',
      'THE CLOSET', 'TREND STORE', 'SHOE HOUSE'
    ];

    let shopIndex = 0;

    const addShop = (x, z, rotation = 0, label = null) => {
      const shop = createShop(
        this.scene,
        x,
        z,
        label || shopLabels[shopIndex % shopLabels.length],
        shopColours[shopIndex % shopColours.length],
        rotation
      );

      this.buildings.push(shop);

      const rotated = Math.abs(Math.sin(rotation)) > 0.5;

      this.addObstacle(
        x,
        z,
        rotated ? 2.6 : 3.6,
        rotated ? 3.6 : 2.6
      );

      shopIndex++;
      return shop;
    };

    // Babu Market and its green/open area.
    groundPlane(this.scene, -47, -39, 35, 38, '#78906c', 0.018);
    groundPlane(this.scene, -47, -39, 24, 23, '#8b9b76', 0.025);

    addShop(-55, -18, 0, 'BABU MARKET');
    addShop(-47, -18, 0, 'ETHNIC WEAR');
    addShop(-39, -18, 0, 'SAREE HOUSE');
    addShop(-55, -10, Math.PI, 'TRADITIONAL WEAR');
    addShop(-47, -10, Math.PI, 'BOUTIQUE');
    addShop(-39, -10, Math.PI, 'FABRIC HOUSE');

    // Northern Export Area.
    for (const x of [-20, -12, -4, 4, 12, 20]) {
      addShop(x, -49, 0);
    }

    for (const x of [-18, -10, -2, 6, 14, 22, 30]) {
      addShop(x, -36, Math.PI);
    }

    // Central market: broken-up shop blocks.
    for (const z of [-1, 7, 15]) {
      addShop(-24, z, Math.PI / 2);
    }

    for (const x of [-15, -7, 1, 9, 17, 25]) {
      addShop(x, 2, 0);
    }

    for (const x of [-15, -7, 1, 9, 17, 25]) {
      addShop(x, 14, Math.PI);
    }

    for (const z of [-1, 7, 15]) {
      addShop(31, z, -Math.PI / 2);
    }

    // Southern Export Area.
    for (const x of [-22, -14, -6, 2, 10, 18]) {
      addShop(x, 31, 0);
    }

    for (const x of [-18, -10, -2, 6, 14, 22, 30]) {
      addShop(x, 44, Math.PI);
    }

    // Western retail row.
    for (const z of [27, 35, 43]) {
      addShop(-47, z, Math.PI / 2);
    }

    // Permanent street vendors.
    const palettes = [
      ['#e85d75', '#f4b942', '#48a9a6'],
      ['#5b70bd', '#e6a6bc', '#e6c95b'],
      ['#4b9b73', '#d85f43', '#e5c2a0'],
      ['#a56ac6', '#e7a94e', '#54a9b7']
    ];

    const stallData = [
      [-49, -48, 0, 'BABU BARGAINS'],
      [-27, -56, 1, 'EXPORT DEALS'],
      [-7, -56, 2, 'DENIM CORNER'],
      [16, -56, 3, 'STYLE HUB'],
      [31, -43, 0, 'SHOE STOP'],
      [-29, -22, 1, 'BAG BAZAAR'],
      [27, -22, 2, 'FASHION FINDS'],
      [-29, 22, 3, 'THE TEE SHOP'],
      [27, 22, 0, 'ACCESSORY BOX'],
      [-28, 53, 1, 'EXPORT FINDS'],
      [-7, 53, 2, 'COLOUR POP'],
      [16, 53, 3, 'STYLE STOP']
    ];

    for (const [x, z, palette, label] of stallData) {
      const stall = createStall(
        this.scene,
        x,
        z,
        palettes[palette],
        label
      );

      this.stalls.push(stall);
    }

    // Clothing racks in shop forecourts.
    for (const [x, z, rotation] of [
      [-21, -42, 0],
      [25, -29, 0],
      [-20, 22, Math.PI / 2],
      [22, 28, Math.PI / 2],
      [-20, 39, 0],
      [22, 39, 0]
    ]) {
      createClothesRack(this.scene, x, z, rotation);
    }

    // Babu Market green area: trees, paths and seating.
    for (const [x, z, scale] of [
      [-58, -51, 0.95],
      [-48, -53, 0.9],
      [-38, -49, 0.9],
      [-58, -36, 0.85],
      [-39, -36, 0.85],
      [-51, -27, 0.8]
    ]) {
      createTree(this.scene, x, z, scale);
    }

    createRoad(this.scene, -47, -39, 3, 30);

    for (const [x, z] of [[-54, -31], [-40, -31]]) {
      box(this.scene, x, 0.55, z, 2.2, 0.18, 0.65, mat('#8b5c3d'));
      box(this.scene, x - 0.75, 0.28, z, 0.12, 0.55, 0.12, mat('#574536'));
      box(this.scene, x + 0.75, 0.28, z, 0.12, 0.55, 0.12, mat('#574536'));
    }

    // Eastern pedestrian/parking connection.
    groundPlane(this.scene, 61, 25, 12, 48, '#99958a', 0.02);

    for (let z = 5; z <= 48; z += 7) {
      box(this.scene, 61, 0.04, z, 9, 0.025, 0.07, mat('#eee4ce'));
    }

    makeSign(this.scene, 'PARKING', '#465d77', 61, 4, 0, 5);

    // Market landmarks.
    makeSign(this.scene, 'BABU MARKET', '#465d77', -47, 5.2, -5, 8);
    makeSign(this.scene, 'EXPORT LANE B', '#486b54', -5, 5.2, -42, 8);
    makeSign(this.scene, 'EXPORT LANE A', '#486b54', 20, 5.2, -29, 8);
    makeSign(this.scene, 'EXPORT LANE E', '#486b54', 12, 5.2, 37, 8);
    makeSign(this.scene, 'EXPORT LANE F', '#486b54', -12, 5.2, 50, 8);

    // Southern entrance.
    box(this.scene, -12, 2.5, 63, 0.8, 5, 1, mat('#96603d'));
    box(this.scene, 12, 2.5, 63, 0.8, 5, 1, mat('#96603d'));
    box(this.scene, 0, 5.1, 63, 24.5, 0.6, 1.1, mat('#96603d'));

    makeSign(
      this.scene,
      'WELCOME TO SAROJINI',
      '#39443b',
      0,
      5.3,
      62.35,
      12
    );

    // Outer-edge greenery.
    for (const [x, z] of [
      [-66, -52], [-66, -20], [-66, 20], [-66, 52],
      [66, -52], [66, -20], [66, 20], [66, 52],
      [-48, 61], [-24, 61], [28, 61], [50, 61]
    ]) {
      createTree(this.scene, x, z, 0.72);
    }

    // Street lamps along the outer edges and away from road centres.
    for (const [x, z] of [
      [-34, -56], [35, -56],
      [-34, -8], [35, -8],
      [-34, 57], [35, 57],
      [-57, 20], [59, 20]
    ]) {
      createStreetLamp(this.scene, x, z);
    }

    // Road markings at the southern entrance and cross-road junctions.
    for (let x = -8; x <= 8; x += 2) {
      box(this.scene, x, 0.035, 54, 1.1, 0.025, 0.18, mat('#eee4ce'));
    }

    for (const x of [-32, -4, 39]) {
      for (let z = -5; z <= -1; z += 2) {
        box(this.scene, x, 0.035, z, 0.18, 0.025, 1.1, mat('#eee4ce'));
      }
    }
  }
}
