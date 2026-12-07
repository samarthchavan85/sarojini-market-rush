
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

  box(group, -1.55, 1.35, 2.66, 1.65, 2.7, 0.12, dark);
  box(group, 1.45, 1.55, 2.66, 2.4, 2.1, 0.12, mat('#8eaaa1'));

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

    // 1. Base terrain and surrounding roads.
    groundPlane(scene, 0, 0, 145, 145, '#b9b4a8', -0.05);
    groundPlane(scene, 0, 0, 66, 119, '#c9c0ad', -0.025);

    createRoad(scene, 0, -67, 145, 5.5);
    createRoad(scene, 0, 64, 145, 6);
    createRoad(scene, -68, 0, 5.5, 130);
    createRoad(scene, 68, 0, 5.5, 130);

    createRoad(scene, -51, -5, 35, 4.5);
    createRoad(scene, 51, -5, 35, 4.5);

    createRoad(scene, 0, 62, 140, 5.5);
    createRoad(scene, -53, -36, 4, 60);
    createRoad(scene, 53, -35, 4, 60);

    // 2. Main market lanes.
    createRoad(scene, -31, 0, 3.8, 113);
    createRoad(scene, 32, 0, 4, 113);
    createRoad(scene, 53, 0, 3.5, 113);
    createRoad(scene, 2, 0, 4.2, 105);

    createRoad(scene, -13, -25, 32, 3.2);
    createRoad(scene, 17, -25, 27, 3.2);
    createRoad(scene, -13, 16, 31, 3.2);
    createRoad(scene, 17, 16, 27, 3.2);

    // 3. Babu Market.
    groundPlane(scene, -49, -48, 30, 25, '#c5bba9', 0.018);

    addShop(-57, -50, 0, 'BABU MARKET');
    addShop(-49, -50, 0, 'FABRIC HOUSE');
    addShop(-41, -50, 0, 'ETHNIC WEAR');

    addShop(-57, -42, Math.PI, 'SAREE HOUSE');
    addShop(-49, -42, Math.PI, 'KIDS WEAR');
    addShop(-41, -42, Math.PI, 'TRADITIONAL WEAR');

    createRoad(scene, -49, -33, 28, 3);

    // 4. Northern Export Lanes A and B.
    createRoad(scene, -1, -43, 62, 3.5);
    createRoad(scene, 15, -31, 34, 3.5);

    for (const x of [-24, -16, -8, 0, 8, 16, 24]) {
      addShop(x, -52, 0);
    }

    for (const x of [-20, -12, -4, 4, 12, 20, 28]) {
      addShop(x, -35, Math.PI);
    }

    addShop(-25, -27, Math.PI / 2, 'EXPORT COLLECTION');
    addShop(26, -25, -Math.PI / 2, 'SHOE COLLECTION');

    // 5. Keshav Park.
    groundPlane(scene, -19, -2, 17, 36, '#8fbd91', 0.025);
    createRoad(scene, -19, -2, 2, 32);

    for (const [x, z, scale] of [
      [-25, -16, 0.8],
      [-13, -16, 0.8],
      [-25, 8, 0.85],
      [-13, 8, 0.85],
      [-19, -2, 0.75]
    ]) {
      createTree(scene, x, z, scale);
    }

    // 6. Central shopping blocks.
    createRoad(scene, 2, 0, 4.2, 68);

    for (const z of [-20, -12, -4, 4, 12]) {
      addShop(-7, z, Math.PI / 2);
      addShop(11, z, -Math.PI / 2);
    }

    for (const x of [-5, 3, 11, 19]) {
      addShop(x, -24, 0);
      addShop(x, 20, Math.PI);
    }

    // 7. Temple-side green area.
    groundPlane(scene, 22, -1, 15, 35, '#91c69b', 0.025);
    createRoad(scene, 22, -1, 2, 30);

    for (const [x, z, scale] of [
      [17, -13, 0.8],
      [27, -13, 0.8],
      [17, 10, 0.85],
      [27, 10, 0.85]
    ]) {
      createTree(scene, x, z, scale);
    }

    const temple = new THREE.Group();
    temple.position.set(22, 0, -1);
    scene.add(temple);

    box(temple, 0, 1.5, 0, 5, 3, 5, mat('#d7c6a4'));
    box(temple, 0, 3.35, 0, 3.2, 0.7, 3.2, mat('#b77c4e'));
    box(temple, 0, 4.1, 0, 0.3, 1, 0.3, mat('#a34f3f'));

    // 8. Southern Export Lanes E and F.
    createRoad(scene, 0, 27, 62, 3.5);
    createRoad(scene, 0, 42, 62, 3.5);

    for (const x of [-23, -15, -7, 1, 9, 17, 25]) {
      addShop(x, 22, 0);
    }

    for (const x of [-22, -14, -6, 2, 10, 18, 26]) {
      addShop(x, 47, Math.PI);
    }

    addShop(-26, 34, Math.PI / 2, 'GARMENT HOUSE');
    addShop(28, 34, -Math.PI / 2, 'ACCESSORY STORE');

    // 9. Western surroundings and parking.
    groundPlane(scene, -53, 18, 25, 35, '#a9a59b', 0.02);

    for (let z = 5; z <= 31; z += 7) {
      box(scene, -53, 0.035, z, 20, 0.025, 0.08, mat('#eee6d4'));
    }

    makeSign(scene, 'CAR PARK', '#465d77', -53, 4, 0, 5);

    addShop(-57, 43, 0, 'FOOD CORNER');
    addShop(-49, 43, 0, 'SOUTH SQUARE');
    addShop(-41, 43, 0, 'SHOPPING CENTRE');

    createRoad(scene, -36, 35, 3, 32);

    // 10. Eastern surroundings and BC Block Park.
    groundPlane(scene, 53, -48, 23, 22, '#91c69b', 0.025);

    for (const [x, z] of [
      [46, -54],
      [59, -54],
      [46, -42],
      [59, -42]
    ]) {
      createTree(scene, x, z, 0.75);
    }

    makeSign(scene, 'BC BLOCK PARK', '#466b4b', 53, 4, -48, 6);

    addShop(60, -22, Math.PI / 2, 'LOCAL SHOPS');
    addShop(60, -14, Math.PI / 2, 'DAIRY SHOP');
    addShop(60, 5, Math.PI / 2, 'SERVICE CENTRE');

    groundPlane(scene, 53, 31, 22, 23, '#a9a59b', 0.02);

    for (let z = 23; z <= 39; z += 6) {
      box(scene, 53, 0.035, z, 17, 0.025, 0.08, mat('#eee6d4'));
    }

    // 11. Metro approach.
    createRoad(scene, 53, 57, 35, 4);

    const metro = new THREE.Group();
    metro.position.set(56, 0, 52);
    scene.add(metro);

    box(metro, 0, 1.5, 0, 8, 3, 5, mat('#d7d9d6'));
    box(metro, 0, 3.1, 0, 8.5, 0.25, 5.5, mat('#4c718d'));

    makeSign(
      metro,
      'SAROJINI NAGAR METRO',
      '#315c80',
      0, 3.6, 2.65,
      7.5
    );

    // 12. Permanent street stalls.
    const palettes = [
      ['#e85d75', '#f4b942', '#48a9a6'],
      ['#5b70bd', '#e6a6bc', '#e6c95b'],
      ['#4b9b73', '#d85f43', '#e5c2a0'],
      ['#a56ac6', '#e7a94e', '#54a9b7']
    ];

    const stallData = [
      [-27, -57, 0, 'EXPORT DEALS'],
      [-7, -57, 1, 'DENIM CORNER'],
      [17, -57, 2, 'STYLE HUB'],
      [-28, -17, 3, 'BAG BAZAAR'],
      [28, -17, 0, 'SHOE STOP'],
      [-28, 13, 1, 'FASHION FINDS'],
      [28, 13, 2, 'ACCESSORIES'],
      [-27, 52, 3, 'EXPORT FINDS'],
      [-7, 52, 0, 'COLOUR POP'],
      [17, 52, 1, 'STYLE STOP']
    ];

    for (const [x, z, palette, label] of stallData) {
      const stall = createStall(scene, x, z, palettes[palette], label);
      this.stalls.push(stall);
    }

    // 13. Clothing racks.
    for (const [x, z, rotation] of [
      [-25, -30, 0],
      [25, -30, 0],
      [-26, 18, Math.PI / 2],
      [27, 18, Math.PI / 2],
      [-25, 38, 0],
      [25, 38, 0]
    ]) {
      createClothesRack(scene, x, z, rotation);
    }

    // 14. Trees and street lamps.
    for (const [x, z, scale] of [
      [-34, -56, 0.7],
      [35, -56, 0.7],
      [-34, 0, 0.7],
      [35, 0, 0.7],
      [-34, 55, 0.7],
      [35, 55, 0.7],
      [-65, -50, 0.8],
      [-65, 20, 0.8],
      [65, -50, 0.8],
      [65, 20, 0.8]
    ]) {
      createTree(scene, x, z, scale);
    }

    for (const [x, z] of [
      [-34, -48],
      [35, -48],
      [-34, -5],
      [35, -5],
      [-34, 35],
      [35, 35],
      [-55, 58],
      [55, 58]
    ]) {
      createStreetLamp(scene, x, z);
    }

    // 15. Wayfinding signs.
    makeSign(
      scene,
      'SAROJINI NAGAR MARKET',
      '#9a3d32',
      0, 6, -61,
      12
    );

    makeSign(scene, 'BABU MARKET', '#465d77', -49, 5, -34, 7);
    makeSign(scene, 'EXPORT LANE B', '#486b54', -7, 5, -43, 7);
    makeSign(scene, 'EXPORT LANE A', '#486b54', 19, 5, -31, 7);
    makeSign(scene, 'EXPORT LANE D', '#486b54', 5, 5, 8, 7);
    makeSign(scene, 'EXPORT LANE E', '#486b54', 12, 5, 27, 7);
    makeSign(scene, 'EXPORT LANE F', '#486b54', -12, 5, 42, 7);

    // 16. Road markings.
    for (let x = -15; x <= 15; x += 3) {
      box(
        scene,
        x, 0.035, 62,
        1.5, 0.025, 0.15,
        mat('#eee6d4')
      );
    }

    for (const x of [-51, 51]) {
      for (let z = -11; z <= -1; z += 3) {
        box(
          scene,
          x, 0.035, z,
          0.15, 0.025, 1.5,
          mat('#eee6d4')
        );
      }
    }

    createRoad(scene, 0, 58, 18, 5);
  }
}
