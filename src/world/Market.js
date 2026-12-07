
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
  const group = new THREE.Group();
  group.position.set(x, 0, z);
  scene.add(group);

  box(group, 0, 0.65, 0, 3.4, 1.3, 1.6, mat('#96603d'));
  box(group, 0, 1.36, 0, 3.55, 0.12, 1.72, mat('#d7b58a'));

  for (let i = 0; i < 8; i++) {
    box(
      group,
      -1.25 + i * 0.36,
      2.02,
      -0.25,
      0.32,
      0.9,
      0.06,
      mat(palette[i % palette.length])
    );

    box(
      group,
      -1.25 + i * 0.36,
      2.52,
      -0.25,
      0.035,
      0.1,
      0.035,
      mat('#50382b')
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

  box(group, -3.38, 2.6, 0, 0.44, 5.2, 5.2, wall);
  box(group, 3.38, 2.6, 0, 0.44, 5.2, 5.2, wall);
  box(group, 0, 2.6, -2.38, 6.8, 5.2, 0.44, wall);

  box(group, -2.85, 2.6, 2.38, 0.55, 5.2, 0.44, wall);
  box(group, 3.05, 2.6, 2.38, 0.55, 5.2, 0.44, wall);
  box(group, 0, 4.72, 2.38, 5.3, 0.96, 0.44, wall);

  box(group, -1.75, 1.48, 2.42, 1.45, 2.95, 0.12, mat('#51483c'));
  box(group, 1.0, 1.65, 2.42, 2.45, 2.45, 0.12, mat('#829c91'));

  box(group, 1.0, 2.9, 2.5, 2.6, 0.12, 0.12, trim);
  box(group, 1.0, 0.42, 2.5, 2.6, 0.12, 0.12, trim);

  box(group, 0, 3.62, 3.0, 6.6, 0.2, 1.25, mat('#d9a65d'));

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
    this.placementObstacles.push({ x, z, halfX, halfZ });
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
    if (!this.playerStall || this.playerStallPlaced || this.placementActive) {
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
    if (!this.placementActive || !this.playerStall) return false;

    const limit = this.worldLimit - 3;

    this.playerStall.position.x = THREE.MathUtils.clamp(x, -limit, limit);
    this.playerStall.position.z = THREE.MathUtils.clamp(z, -limit, limit);

    return this.isValidPlayerStallPosition(
      this.playerStall.position.x,
      this.playerStall.position.z,
      this.placementRotation
    );
  }

  rotatePlayerStallPreview(angle = Math.PI / 4) {
    if (!this.placementActive || !this.playerStall) return false;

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

      if (dx < halfX + 1.95 && dz < halfZ + 1.075) return false;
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
    if (!this.placementActive || !this.playerStall) return false;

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
    if (!this.placementActive || !this.playerStall) return false;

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

      const cos = Math.abs(Math.cos(rotation));
      const sin = Math.abs(Math.sin(rotation));

      this.addObstacle(
        x,
        z,
        cos * 3.6 + sin * 2.6,
        sin * 3.6 + cos * 2.6
      );

      shopIndex++;
      return shop;
    };

    const addLamp = (x, z) => {
      createStreetLamp(scene, x, z);
      this.addObstacle(x, z, 0.7, 0.7);
    };

    const addTree = (x, z, scale = 1) => {
      createTree(scene, x, z, scale);
      this.addObstacle(x, z, 1.4 * scale, 1.4 * scale);
    };

    const horizontalRoad = (z, width = 4.2) => {
      groundPlane(scene, 0, z, 130, width, '#77736b', 0.018);
    };

    const verticalRoad = (x, width = 4.2) => {
      groundPlane(scene, x, 0, width, 130, '#77736b', 0.018);
    };

    // 1. Ground.
    groundPlane(scene, 0, 0, 145, 145, '#b9b4a8', -0.06);
    groundPlane(scene, 0, 0, 124, 124, '#d0c4aa', -0.035);

    // 2. Outer roads.
    horizontalRoad(-63, 5);
    horizontalRoad(63, 5);
    verticalRoad(-63, 5);
    verticalRoad(63, 5);

    // 3. Internal roads.
    for (const z of [-43, -19, 7, 33, 55]) {
      horizontalRoad(z);
    }

    for (const x of [-48, -25, 0, 25, 48]) {
      verticalRoad(x);
    }

    // 4. Babu Market.
    groundPlane(scene, -48, -49, 26, 22, '#c8baa2', 0.012);

    for (const z of [-55, -47]) {
      addShop(-57, z, Math.PI / 2, 'BABU MARKET');
      addShop(-49, z, Math.PI / 2, 'FABRIC HOUSE');
      addShop(-41, z, -Math.PI / 2, 'ETHNIC WEAR');
    }

    makeSign(scene, 'BABU MARKET', '#465d77', -48, 6, -36, 8);

    // 5. Central shopping precinct.
    groundPlane(scene, 0, 0, 54, 70, '#d7c7a7', 0.012);

    const centralRows = [
      { x: -9, rotation: Math.PI / 2 },
      { x: 9, rotation: -Math.PI / 2 },
      { x: 17, rotation: Math.PI / 2 },
      { x: 35, rotation: -Math.PI / 2 }
    ];

    for (const row of centralRows) {
      for (const z of [-29, -21, -13, -5, 5, 13, 21, 29]) {
        addShop(row.x, z, row.rotation);
      }
    }

    for (const z of [-34, -9, 17, 37]) {
      groundPlane(scene, 13, z, 44, 5.5, '#cdbd9e', 0.022);
    }

    makeSign(
      scene,
      'SAROJINI NAGAR MAIN MARKET',
      '#465d77',
      13,
      6,
      -39,
      11
    );

    // 6. Export shopping lanes.
    groundPlane(scene, 42, -17, 18, 43, '#d8c9a9', 0.02);

    for (const z of [-31, -23, -15, -7, 1, 9]) {
      addShop(36, z, Math.PI / 2, 'EXPORT WEAR');
      addShop(48, z, -Math.PI / 2, 'FASHION STORE');
    }

    makeSign(scene, 'EXPORT LANE A', '#486b54', 42, 5.8, -40, 7);
    makeSign(scene, 'EXPORT LANE D', '#486b54', 42, 5.8, 16, 7);

    for (const x of [-34, -26, -18, -10, -2, 6, 14, 22]) {
      addShop(x, 43, 0, 'EXPORT COLLECTION');
    }

    makeSign(scene, 'EXPORT LANE F', '#486b54', 0, 5.8, 50, 7);

    // 7. Eastern pedestrian precinct.
    groundPlane(scene, 54, 0, 17, 49, '#d7c7a7', 0.025);

    const palettes = [
      ['#e85d75', '#f4b942', '#48a9a6'],
      ['#5b70bd', '#e6a6bc', '#e6c95b'],
      ['#4b9b73', '#d85f43', '#e5c2a0'],
      ['#a56ac6', '#e7a94e', '#54a9b7']
    ];

    const pedestrianStalls = [
      [53, -22, 0, 'BAG BAZAAR'],
      [53, -8, 1, 'FASHION FINDS'],
      [53, 8, 2, 'ACCESSORIES'],
      [53, 22, 3, 'STYLE STOP']
    ];

    for (const [x, z, palette, label] of pedestrianStalls) {
      this.stalls.push(createStall(scene, x, z, palettes[palette], label));
    }

    // 8. Western parking.
    groundPlane(scene, -54, 18, 18, 30, '#aaa69d', 0.025);

    for (let x = -61; x <= -47; x += 4) {
      box(scene, x, 0.045, 18, 0.055, 0.025, 26, mat('#eee6d4'));
    }

    makeSign(scene, 'PARKING', '#465d77', -54, 4, 0, 5);

    addShop(-56, 42, Math.PI / 2, 'LOCAL SHOPS');
    addShop(-48, 42, Math.PI / 2, 'FOOD CORNER');

    // 9. Eastern parking and neighbourhood.
    groundPlane(scene, 57, 38, 17, 22, '#aaa69d', 0.025);

    for (let x = 51; x <= 63; x += 4) {
      box(scene, x, 0.045, 38, 0.055, 0.025, 18, mat('#eee6d4'));
    }

    addShop(59, -47, Math.PI / 2, 'LOCAL SHOPS');
    addShop(59, -39, Math.PI / 2, 'DAIRY SHOP');

    // 10. Metro approach.
    groundPlane(scene, 48, 58, 30, 8, '#c7b99e', 0.025);

    const metro = new THREE.Group();
    metro.position.set(48, 0, 55);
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

    // 11. Permanent stalls.
    const stallData = [
      [-21, -37, 0, 'EXPORT DEALS'],
      [21, -37, 1, 'DENIM CORNER'],
      [-21, 37, 2, 'STYLE HUB'],
      [21, 37, 3, 'BAG BAZAAR'],
      [-42, -17, 0, 'FASHION FINDS'],
      [42, 17, 1, 'ACCESSORIES'],
      [-42, 17, 2, 'EXPORT FINDS'],
      [42, -17, 3, 'STYLE STOP']
    ];

    for (const [x, z, palette, label] of stallData) {
      this.stalls.push(
        createStall(scene, x, z, palettes[palette], label)
      );
    }

    // 12. Clothing racks.
    for (const [x, z, rotation] of [
      [-15, -30, 0],
      [15, -30, 0],
      [-15, 30, 0],
      [15, 30, 0],
      [29, -12, Math.PI / 2],
      [29, 12, Math.PI / 2]
    ]) {
      createClothesRack(scene, x, z, rotation);
      this.addObstacle(x, z, 1.8, 0.8);
    }

    // 13. Trees.
    for (const [x, z, scale] of [
      [-57, -29, 0.8],
      [-57, 0, 0.8],
      [-57, 46, 0.8],
      [57, -30, 0.8],
      [57, 0, 0.8],
      [57, 46, 0.8],
      [-40, 55, 0.7],
      [34, 55, 0.7]
    ]) {
      addTree(x, z, scale);
    }

    // 14. STREETLIGHTS.
    // All lamps are placed in the outer sidewalk strips.
    // Road centre lines are at x = -63, -48, -25, 0, 25, 48, 63.
    // No lamp is placed on these road centre lines.
    //
    // The side pavement strips are between x = 51 and x = 60.
    // Lamp x positions are deliberately kept at +/-57.
    // Their z positions avoid the horizontal road surfaces.

    const sidewalkLampPositions = [
      [-57, -55],
      [-57, -28],
      [-57, 0],
      [-57, 20],
      [-57, 46],

      [57, -55],
      [57, -28],
      [57, 0],
      [57, 20],
      [57, 46]
    ];

    for (const [x, z] of sidewalkLampPositions) {
      addLamp(x, z);
    }

    // 15. Entrance sign and road markings.
    makeSign(
      scene,
      'SAROJINI NAGAR MARKET',
      '#9a3d32',
      0,
      6,
      -60,
      12
    );

    for (let x = -15; x <= 15; x += 4) {
      box(
        scene,
        x,
        0.045,
        63,
        1.8,
        0.025,
        0.12,
        mat('#eee6d4')
      );
    }
  }
}
