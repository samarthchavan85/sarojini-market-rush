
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

function createShop(scene, x, z, label, color, rotation = 0) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotation;
  scene.add(group);

  const wall = mat(color);
  const trim = mat('#e8d4b1');
  const dark = mat('#51483c');

  box(group, 0, 2.6, 0, 7.2, 5.2, 5.2, wall);

  // Shop entrance and display window.
  box(group, -1.55, 1.35, 2.66, 1.65, 2.7, 0.12, dark);
  box(group, 1.45, 1.55, 2.66, 2.4, 2.1, 0.12, mat('#8eaaa1'));

  // Front trim and awning.
  box(group, 0, 4.85, 2.68, 7.35, 0.28, 0.25, trim);
  box(group, 0, 3.65, 3.1, 7.4, 0.18, 1.25, mat('#d9a65d'));

  for (let i = 0; i < 7; i++) {
    box(
      group,
      -3.15 + i * 1.05,
      3.53,
      3.72,
      0.08,
      0.35,
      0.12,
      mat(i % 2 ? '#f3e0bd' : '#b84f4a')
    );
  }

  makeSign(group, label, '#39443b', 0, 5.55, 2.72, 6.8);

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
    '#e85d75',
    '#f4b942',
    '#48a9a6',
    '#5b70bd',
    '#d8d2bd',
    '#a56ac6'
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
    this.playerStall.visible = true;
    this.playerStall.userData.isOpen = false;

    return true;
  }

  build() {
    const scene = this.scene;

    const shopColours = [
      '#d8b795',
      '#c9b59e',
      '#d5c5ad',
      '#b9b6a5',
      '#d4ad94',
      '#c7c2ad'
    ];

    const shopLabels = [
      'FASHION HOUSE',
      'EXPORT WEAR',
      'DENIM STORE',
      'STYLE POINT',
      'SHOE HOUSE',
      'ACCESSORIES',
      'BAG STORE',
      'TREND COLLECTION'
    ];

    let shopIndex = 0;

    const addShop = (x, z, rotation = 0, label = null) => {
      const shop = createShop(
        scene,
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

    // 1. Base terrain.
    groundPlane(scene, 0, 0, 132, 132, '#b9b4a8', -0.05);
    groundPlane(scene, 0, 0, 112, 112, '#c9c0ad', -0.025);

    // 2. Outer roads: narrow boundary roads instead of oversized roads.
    createRoad(scene, 0, -62, 132, 4);
    createRoad(scene, 0, 62, 132, 4);
    createRoad(scene, -62, 0, 4, 124);
    createRoad(scene, 62, 0, 4, 124);

    // 3. Main connecting lanes.
    createRoad(scene, -34, 0, 3.2, 94);
    createRoad(scene, 34, 0, 3.2, 94);
    createRoad(scene, 0, -20, 78, 3.2);
    createRoad(scene, 0, 20, 78, 3.2);

    // 4. Babu Market: compact rows around a narrow internal lane.
    groundPlane(scene, -47, -3, 25, 40, '#c5bba9', 0.018);

    for (const z of [-16, -8, 0, 8, 16]) {
      addShop(-53, z, -Math.PI / 2, 'BABU MARKET');
      addShop(-41, z, Math.PI / 2);
    }

    createRoad(scene, -47, -3, 4.5, 38);

    // 5. Northern Export Lanes.
    groundPlane(scene, 0, -37, 59, 25, '#c9c0ad', 0.018);

    createRoad(scene, 0, -37, 57, 3.5);

    for (const x of [-22, -14, -6, 2, 10, 18, 26]) {
      addShop(x, -45, 0);
      addShop(x, -29, Math.PI);
    }

    // Connect the northern lanes to the central market.
    createRoad(scene, -27, -24, 3, 13);
    createRoad(scene, 27, -24, 3, 13);

    // 6. Main central shopping precinct.
    groundPlane(scene, 0, 0, 58, 37, '#cfc2a9', 0.018);

    // Central pedestrian shopping lane.
    createRoad(scene, 0, 0, 7, 52);

    for (const x of [-18, -9, 0, 9, 18]) {
      addShop(x, -8, 0);
      addShop(x, 8, Math.PI);
    }

    // Cross-lanes connecting the shopping rows.
    createRoad(scene, -25, 0, 3.2, 34);
    createRoad(scene, 25, 0, 3.2, 34);

    // Smaller shops along the connecting lanes.
    addShop(-29, -12, -Math.PI / 2, 'BAG STORE');
    addShop(-29, 0, -Math.PI / 2, 'FASHION STORE');
    addShop(-29, 12, -Math.PI / 2, 'ACCESSORIES');

    addShop(29, -12, Math.PI / 2, 'SHOE STORE');
    addShop(29, 0, Math.PI / 2, 'DENIM STORE');
    addShop(29, 12, Math.PI / 2, 'GARMENT STORE');

    // 7. Southern Export Lanes.
    groundPlane(scene, 0, 37, 59, 25, '#c9c0ad', 0.018);

    createRoad(scene, 0, 37, 57, 3.5);

    for (const x of [-22, -14, -6, 2, 10, 18, 26]) {
      addShop(x, 29, 0);
      addShop(x, 45, Math.PI);
    }

    createRoad(scene, -27, 24, 3, 12);
    createRoad(scene, 27, 24, 3, 12);

    // 8. Small surrounding commercial area.
    groundPlane(scene, 46, 0, 22, 48, '#b9b4a8', 0.018);

    for (const z of [-18, -9, 0, 9, 18]) {
      addShop(45, z, -Math.PI / 2, 'LOCAL SHOP');
      addShop(56, z, Math.PI / 2, 'MARKET STORE');
    }

    // 9. Western open area and parking.
    groundPlane(scene, -48, 42, 26, 22, '#aaa69d', 0.018);

    for (let z = 34; z <= 50; z += 5) {
      box(
        scene,
        -48,
        0.035,
        z,
        19,
        0.025,
        0.08,
        mat('#eee6d4')
      );
    }

    makeSign(scene, 'PARKING', '#465d77', -48, 4, 31, 5);

    // 10. Permanent street stalls.
    const palettes = [
      ['#e85d75', '#f4b942', '#48a9a6'],
      ['#5b70bd', '#e6a6bc', '#e6c95b'],
      ['#4b9b73', '#d85f43', '#e5c2a0'],
      ['#a56ac6', '#e7a94e', '#54a9b7']
    ];

    const stallData = [
      [-29, -38, 0, 'EXPORT DEALS'],
      [-29, 0, 1, 'BAG BAZAAR'],
      [-29, 38, 2, 'FASHION FINDS'],
      [29, -38, 3, 'EXPORT FINDS'],
      [29, 0, 0, 'COLOUR POP'],
      [29, 38, 1, 'STYLE STOP'],
      [-10, -54, 2, 'DENIM CORNER'],
      [10, 54, 3, 'ACCESSORY HUB']
    ];

    for (const [x, z, palette, label] of stallData) {
      const stall = createStall(
        scene,
        x,
        z,
        palettes[palette],
        label
      );

      this.stalls.push(stall);
    }

    // 11. Clothing racks near the shopping lanes.
    for (const [x, z, rotation] of [
      [-23, -14, 0],
      [23, -14, 0],
      [-23, 14, 0],
      [23, 14, 0],
      [-12, -24, Math.PI / 2],
      [12, 24, Math.PI / 2]
    ]) {
      createClothesRack(scene, x, z, rotation);
    }

    // 12. Trees around the edges, keeping pedestrian lanes clear.
    for (const [x, z, scale] of [
      [-59, -48, 0.75],
      [-59, 45, 0.75],
      [59, -48, 0.75],
      [59, 45, 0.75],
      [-36, -56, 0.7],
      [36, -56, 0.7],
      [-36, 56, 0.7],
      [36, 56, 0.7],
      [-48, 57, 0.7],
      [48, 57, 0.7]
    ]) {
      createTree(scene, x, z, scale);
    }

    // 13. Street lamps along the outer roads.
    for (const [x, z] of [
      [-59, -30],
      [-59, 0],
      [-59, 30],
      [59, -30],
      [59, 0],
      [59, 30],
      [-30, -59],
      [0, -59],
      [30, -59],
      [-30, 59],
      [0, 59],
      [30, 59]
    ]) {
      createStreetLamp(scene, x, z);
    }

    // 14. Metro entrance on the eastern approach.
    createRoad(scene, 52, -54, 20, 4);

    const metro = new THREE.Group();
    metro.position.set(52, 0, -49);
    scene.add(metro);

    box(metro, 0, 1.5, 0, 8, 3, 5, mat('#d7d9d6'));
    box(metro, 0, 3.1, 0, 8.5, 0.25, 5.5, mat('#4c718d'));

    makeSign(
      metro,
      'SAROJINI NAGAR METRO',
      '#315c80',
      0,
      3.6,
      2.65,
      7.5
    );

    // 15. Market entrance sign.
    makeSign(
      scene,
      'SAROJINI NAGAR MARKET',
      '#9a3d32',
      0,
      6,
      -59,
      12
    );

    // 16. Export lane wayfinding.
    makeSign(scene, 'EXPORT LANE', '#486b54', 0, 5, -25, 6);
    makeSign(scene, 'EXPORT LANE', '#486b54', 0, 5, 25, 6);
    makeSign(scene, 'BABU MARKET', '#465d77', -47, 5, -25, 7);

    // 17. Road markings on the outer approach.
    for (let x = -15; x <= 15; x += 3) {
      box(
        scene,
        x,
        0.035,
        62,
        1.5,
        0.025,
        0.15,
        mat('#eee6d4')
      );
    }
  }
}
