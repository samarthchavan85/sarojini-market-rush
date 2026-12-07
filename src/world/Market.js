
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

  box(
    group,
    0, 0, 0,
    width, 0.72, 0.13,
    mat(color)
  );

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
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  scene.add(group);

  const wood = mat('#96603d');
  const dark = mat('#50382b');

  box(group, 0, 0.65, 0, 3.4, 1.3, 1.6, wood);
  box(group, 0, 1.36, 0, 3.55, 0.12, 1.72, mat('#d7b58a'));

  for (let i = 0; i < 8; i++) {
    const cloth = box(
      group,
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
      group,
      -1.25 + i * 0.36,
      2.52,
      -0.25,
      0.035,
      0.1,
      0.035,
      dark
    );
  }

  box(group, 0, 2.72, 0, 3.9, 0.12, 2.15, mat(palette[0]));
  box(group, 0, 2.83, 0, 0.08, 0.3, 2.15, mat(palette[1]));

  makeSign(group, label, '#333d34', 0, 3.25, 0.83, 3.4);

  return group;
}

function createShop(scene, x, z, label, color, rotation = 0) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  group.rotation.y = rotation;
  scene.add(group);

  const wall = mat(color);
  const trim = mat('#e8d4b1');
  const dark = mat('#51483c');
  const glass = mat('#8eaaa1', 0.3);

  // Shop floor and roof.
  box(group, 0, 0.12, 0, 7.2, 0.24, 5.2, mat('#b8a58a'));
  box(group, 0, 5.12, 0, 7.5, 0.24, 5.5, wall);

  // Side walls and rear wall.
  box(group, -3.5, 2.65, 0, 0.2, 5, 5.2, wall);
  box(group, 3.5, 2.65, 0, 0.2, 5, 5.2, wall);
  box(group, 0, 2.65, -2.5, 7.2, 5, 0.2, wall);

  // Front frame and fascia.
  box(group, -2.45, 4.85, 2.52, 2.1, 0.35, 0.22, trim);
  box(group, 2.35, 4.85, 2.52, 2.3, 0.35, 0.22, trim);
  box(group, 0, 4.85, 2.52, 2.2, 0.35, 0.22, trim);

  box(group, -3.35, 2.55, 2.52, 0.25, 4.7, 0.25, trim);
  box(group, 3.35, 2.55, 2.52, 0.25, 4.7, 0.25, trim);

  // Door and display window.
  box(group, -1.8, 1.45, 2.56, 1.25, 2.7, 0.12, dark);
  box(group, 1.25, 1.75, 2.56, 2.1, 2.1, 0.12, glass);

  // Window frame.
  box(group, 1.25, 2.85, 2.64, 2.25, 0.12, 0.12, trim);
  box(group, 1.25, 0.68, 2.64, 2.25, 0.12, 0.12, trim);
  box(group, 0.15, 1.75, 2.64, 0.12, 2.2, 0.12, trim);
  box(group, 2.35, 1.75, 2.64, 0.12, 2.2, 0.12, trim);

  // Small display items.
  for (let i = 0; i < 5; i++) {
    box(
      group,
      -2.5 + i * 0.38,
      3.7,
      2.7,
      0.22,
      0.45,
      0.08,
      mat(i % 2 ? '#b84f4a' : '#e4c18b')
    );
  }

  makeSign(group, label, '#39443b', 0, 5.65, 2.75, 6.8);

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

function createParkingBuilding(scene, x, z) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  scene.add(group);

  const concrete = mat('#a7a69d');
  const dark = mat('#515653');
  const line = mat('#e8e1cf');

  box(group, 0, 2.8, 0, 13, 5.6, 17, concrete);

  // Open-looking parking levels.
  for (const y of [1.1, 2.8, 4.5]) {
    box(group, 0, y, 8.56, 12.5, 0.12, 0.12, dark);

    for (let xPos = -5; xPos <= 5; xPos += 2.5) {
      box(group, xPos, y - 0.35, 8.58, 0.1, 0.65, 0.1, line);
    }
  }

  for (let y = 1; y <= 4.5; y += 1.75) {
    box(group, -6.3, y, 0, 0.25, 0.25, 16.5, dark);
    box(group, 6.3, y, 0, 0.25, 0.25, 16.5, dark);
  }

  makeSign(group, 'MULTI LEVEL PARKING', '#465d77', 0, 6.3, 8.7, 10);

  return group;
}

function createResidentialBlock(scene, x, z, width, depth, colour) {
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  scene.add(group);

  box(
    group,
    0, 3.5, 0,
    width, 7, depth,
    mat(colour)
  );

  box(
    group,
    0, 7.1, 0,
    width + 0.3, 0.25, depth + 0.3,
    mat('#8c8171')
  );

  const columns = Math.max(2, Math.floor(width / 3));

  for (let i = 0; i < columns; i++) {
    const wx = -width / 2 + 1.5 + i * (width - 3) / Math.max(1, columns - 1);

    for (const y of [2.2, 5.2]) {
      box(
        group,
        wx, y, depth / 2 + 0.07,
        1.1, 1.25, 0.1,
        mat('#718d8a')
      );
    }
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

    // -------------------------------------------------
    // 1. Ground and outer neighbourhood.
    // -------------------------------------------------

    groundPlane(scene, 0, 0, 150, 150, '#b9b4a8', -0.05);
    groundPlane(scene, 0, 0, 125, 125, '#c9c0ad', -0.025);

    createRoad(scene, 0, -68, 145, 6);
    createRoad(scene, 0, 68, 145, 6);
    createRoad(scene, -67, 0, 6, 135);
    createRoad(scene, 67, 0, 6, 135);

    // Surrounding residential blocks.
    const residentialColours = [
      '#c7b69e',
      '#b8ad9a',
      '#d0bda5',
      '#b7b7a8'
    ];

    const residentialBlocks = [
      [-56, -52, 12, 12],
      [-40, -57, 13, 10],
      [48, -55, 13, 12],
      [57, -35, 12, 13],
      [-56, 32, 13, 12],
      [-42, 55, 12, 11],
      [48, 35, 13, 12],
      [56, 55, 12, 10]
    ];

    residentialBlocks.forEach((block, index) => {
      createResidentialBlock(
        scene,
        block[0],
        block[1],
        block[2],
        block[3],
        residentialColours[index % residentialColours.length]
      );
    });

    // -------------------------------------------------
    // 2. Main road framework.
    // -------------------------------------------------

    // Cross Road 1 and Cross Road 3.
    createRoad(scene, 0, -48, 118, 4.5);
    createRoad(scene, 0, 48, 118, 4.5);

    // Cross Road 2 on the eastern side.
    createRoad(scene, 44, 0, 43, 4);

    // Western and eastern boundary roads.
    createRoad(scene, -58, 0, 4, 112);
    createRoad(scene, 58, 0, 4, 112);

    // Main north-south lanes.
    const lanePositions = [
      [-42, 'LANE H'],
      [-28, 'LANE G'],
      [-14, 'LANE F'],
      [0, 'LANE E'],
      [14, 'LANE D'],
      [28, 'LANE C'],
      [42, 'LANE B']
    ];

    lanePositions.forEach(([x]) => {
      createRoad(scene, x, 0, 2.6, 105);
    });

    // Road labels.
    makeSign(scene, 'CROSS ROAD 1', '#465d77', 0, 4, -48, 8);
    makeSign(scene, 'CROSS ROAD 3', '#465d77', 0, 4, 48, 8);
    makeSign(scene, 'CROSS ROAD 2', '#465d77', 44, 4, 0, 8);

    lanePositions.forEach(([x, label]) => {
      makeSign(scene, label, '#486b54', x, 4, -54, 5.5);
    });

    // -------------------------------------------------
    // 3. Babu Market - north-west.
    // -------------------------------------------------

    groundPlane(scene, -31, -34, 25, 20, '#c5bba9', 0.018);

    addShop(-39, -37, 0, 'BABU MARKET');
    addShop(-31, -37, 0, 'SAREE HOUSE');
    addShop(-23, -37, 0, 'ETHNIC WEAR');

    addShop(-39, -29, Math.PI, 'FABRIC HOUSE');
    addShop(-31, -29, Math.PI, 'KIDS WEAR');
    addShop(-23, -29, Math.PI, 'TRADITIONAL WEAR');

    makeSign(scene, 'BABU MARKET', '#465d77', -31, 6, -42, 9);

    // -------------------------------------------------
    // 4. Main market area.
    // -------------------------------------------------

    groundPlane(scene, 0, 0, 45, 73, '#c9b99f', 0.02);

    // Two facing rows of permanent shops.
    // The aisle between them remains open for shoppers.
    const shopRows = [-7, 7];

    const shopRowPositions = [
      -25, -17, -9, -1, 7, 15, 23
    ];

    shopRowPositions.forEach((z, index) => {
      addShop(
        shopRows[0],
        z,
        Math.PI / 2,
        shopLabels[index % shopLabels.length]
      );

      addShop(
        shopRows[1],
        z,
        -Math.PI / 2,
        shopLabels[(index + 3) % shopLabels.length]
      );
    });

    // Additional shops near the southern shopping section.
    addShop(-5, 32, 0, 'GARMENT HOUSE');
    addShop(3, 32, 0, 'SHOE HOUSE');
    addShop(11, 32, 0, 'BAG STORE');

    // -------------------------------------------------
    // 5. Park A and Park B.
    // -------------------------------------------------

    groundPlane(scene, -28, 0, 12, 30, '#8fbd91', 0.025);
    groundPlane(scene, 27, 0, 12, 30, '#91c69b', 0.025);

    for (const [x, z, scale] of [
      [-32, -11, 0.8],
      [-24, -11, 0.8],
      [-32, 1, 0.85],
      [-24, 1, 0.85],
      [-32, 12, 0.8],
      [-24, 12, 0.8],
      [23, -11, 0.8],
      [31, -11, 0.8],
      [23, 1, 0.85],
      [31, 1, 0.85],
      [23, 12, 0.8],
      [31, 12, 0.8]
    ]) {
      createTree(scene, x, z, scale);
    }

    makeSign(scene, 'PARK A', '#466b4b', -28, 4, -16, 5);
    makeSign(scene, 'PARK B', '#466b4b', 27, 4, -16, 5);

    // -------------------------------------------------
    // 6. Eastern pedestrian precinct.
    // -------------------------------------------------

    groundPlane(scene, 42, 0, 22, 72, '#cdbb9d', 0.022);

    createRoad(scene, 42, 0, 2.5, 67);

    // Open pedestrian space with street displays.
    for (const [x, z, rotation] of [
      [37, -24, 0],
      [47, -24, 0],
      [37, -10, 0],
      [47, -10, 0],
      [37, 7, 0],
      [47, 7, 0],
      [37, 23, 0],
      [47, 23, 0]
    ]) {
      createClothesRack(scene, x, z, rotation);
    }

    makeSign(
      scene,
      'PEDESTRIAN PRECINCT',
      '#486b54',
      42, 5, -35,
      10
    );

    // -------------------------------------------------
    // 7. Western multi-level parking.
    // -------------------------------------------------

    groundPlane(scene, -48, 0, 17, 27, '#a9a59b', 0.02);

    createParkingBuilding(scene, -48, 0);
    this.addObstacle(-48, 0, 7, 9);

    // Parking entry and exit approach.
    createRoad(scene, -48, 18, 17, 4);

    makeSign(
      scene,
      'PARKING ENTRY',
      '#465d77',
      -48, 4, 15,
      7
    );

    // -------------------------------------------------
    // 8. Southern public convenience.
    // -------------------------------------------------

    const convenience = new THREE.Group();
    convenience.position.set(0, 0, 39);
    scene.add(convenience);

    box(
      convenience,
      0, 1.5, 0,
      8, 3, 4,
      mat('#c9c1ae')
    );

    box(
      convenience,
      0, 3.1, 0,
      8.3, 0.25, 4.3,
      mat('#77736b')
    );

    makeSign(
      convenience,
      'PUBLIC CONVENIENCE',
      '#465d77',
      0, 3.8, 2.1,
      7
    );

    this.addObstacle(0, 39, 4.2, 2.3);

    // -------------------------------------------------
    // 9. Surface parking near Keshav Park area.
    // -------------------------------------------------

    groundPlane(scene, -43, 36, 22, 17, '#a9a59b', 0.02);

    for (let z = 30; z <= 42; z += 4) {
      box(
        scene,
        -43, 0.035, z,
        19, 0.025, 0.08,
        mat('#eee6d4')
      );
    }

    for (let x = -51; x <= -35; x += 4) {
      box(
        scene,
        x, 0.035, 36,
        0.08, 0.025, 13,
        mat('#eee6d4')
      );
    }

    makeSign(
      scene,
      'SURFACE PARKING',
      '#465d77',
      -43, 4, 27,
      8
    );

    // -------------------------------------------------
    // 10. Street stalls.
    // -------------------------------------------------

    const palettes = [
      ['#e85d75', '#f4b942', '#48a9a6'],
      ['#5b70bd', '#e6a6bc', '#e6c95b'],
      ['#4b9b73', '#d85f43', '#e5c2a0'],
      ['#a56ac6', '#e7a94e', '#54a9b7']
    ];

    const stallData = [
      [37, -31, 0, 'EXPORT DEALS'],
      [47, -17, 1, 'DENIM CORNER'],
      [37, -2, 2, 'STYLE HUB'],
      [47, 13, 3, 'BAG BAZAAR'],
      [37, 29, 0, 'SHOE STOP'],
      [-20, 30, 1, 'FASHION FINDS'],
      [20, 30, 2, 'ACCESSORIES'],
      [-19, -20, 3, 'GARMENT FINDS']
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

    // -------------------------------------------------
    // 11. Additional clothing displays.
    // -------------------------------------------------

    for (const [x, z, rotation] of [
      [-18, -29, 0],
      [18, -29, 0],
      [-18, 25, Math.PI / 2],
      [18, 25, Math.PI / 2],
      [35, 38, 0],
      [49, 38, 0]
    ]) {
      createClothesRack(scene, x, z, rotation);
    }

    // -------------------------------------------------
    // 12. Trees and street lighting.
    // -------------------------------------------------

    for (const [x, z, scale] of [
      [-62, -55, 0.8],
      [-62, 25, 0.8],
      [62, -55, 0.8],
      [62, 25, 0.8],
      [-53, -30, 0.7],
      [53, -30, 0.7],
      [-53, 42, 0.7],
      [53, 42, 0.7]
    ]) {
      createTree(scene, x, z, scale);
    }

    for (const [x, z] of [
      [-58, -42],
      [-58, 20],
      [58, -42],
      [58, 20],
      [-32, -47],
      [32, -47],
      [-32, 47],
      [32, 47]
    ]) {
      createStreetLamp(scene, x, z);
    }

    // -------------------------------------------------
    // 13. Road markings.
    // -------------------------------------------------

    for (let x = -20; x <= 20; x += 4) {
      box(
        scene,
        x, 0.035, -48,
        1.7, 0.025, 0.15,
        mat('#eee6d4')
      );

      box(
        scene,
        x, 0.035, 48,
        1.7, 0.025, 0.15,
        mat('#eee6d4')
      );
    }

    for (const x of [-58, 58]) {
      for (let z = -20; z <= 20; z += 4) {
        box(
          scene,
          x, 0.035, z,
          0.15, 0.025, 1.7,
          mat('#eee6d4')
        );
      }
    }

    // -------------------------------------------------
    // 14. Main entrance sign.
    // -------------------------------------------------

    makeSign(
      scene,
      'SAROJINI NAGAR MARKET',
      '#9a3d32',
      0, 7, -64,
      13
    );
  }
}
