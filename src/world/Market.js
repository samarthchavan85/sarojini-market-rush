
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

  // Shop entrance and display window
  box(group, -1.55, 1.35, 2.66, 1.65, 2.7, 0.12, dark);
  box(group, 1.45, 1.55, 2.66, 2.4, 2.1, 0.12, mat('#8eaaa1'));

  box(group, 0, 4.85, 2.68, 7.35, 0.28, 0.25, trim);

  // Awning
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

    // Permanent stall collision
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

    // Building and shop collision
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
    // Main market ground
    groundPlane(
      this.scene,
      0,
      0,
      160,
      160,
      '#c8b99a',
      -0.04
    );

    // Perimeter streets
    createRoad(this.scene, 0, -72, 150, 8);
    createRoad(this.scene, 0, 72, 150, 8);
    createRoad(this.scene, -72, 0, 8, 150);
    createRoad(this.scene, 72, 0, 8, 150);

    // Internal horizontal cross roads
    const crossRoads = [-48, -24, 0, 24, 48];

    for (const z of crossRoads) {
      createRoad(this.scene, 0, z, 135, 8);
    }

    // Internal vertical lanes
    const verticalLanes = [-48, -24, 0, 24, 48];

    for (const x of verticalLanes) {
      createRoad(this.scene, x, 0, 8, 135);
    }

    // Slightly lighter pedestrian paths beside main lanes
    for (const z of [-36, -12, 12, 36]) {
      groundPlane(
        this.scene,
        0,
        z,
        130,
        3.2,
        '#b9a98c',
        0.018
      );
    }

    // Market blocks and shop fronts
    const shopColours = [
      '#d9a77f',
      '#e4c18f',
      '#c68f81',
      '#9eaf91',
      '#d4b4a0',
      '#c4a6c9'
    ];

    const shopRows = [
      { z: -42, rotation: 0 },
      { z: -30, rotation: Math.PI },
      { z: -18, rotation: 0 },
      { z: -6, rotation: Math.PI },
      { z: 18, rotation: 0 },
      { z: 30, rotation: Math.PI },
      { z: 42, rotation: 0 }
    ];

    const shopXs = [-40, -16, 16, 40];

    let shopIndex = 0;

    for (const row of shopRows) {
      for (const x of shopXs) {
        // Keep the centre pedestrian square open.
        if (Math.abs(x) < 20 && Math.abs(row.z) < 20) {
          continue;
        }

        const labels = [
          'FASHION',
          'DENIM HOUSE',
          'STYLE POINT',
          'BARGAIN SHOP',
          'EXPORT WEAR',
          'ACCESSORIES',
          'THE CLOSET',
          'TREND STORE'
        ];

        const shop = createShop(
          this.scene,
          x,
          row.z,
          labels[shopIndex % labels.length],
          shopColours[shopIndex % shopColours.length],
          row.rotation
        );

        this.buildings.push(shop);

        const rotated = Math.abs(Math.sin(row.rotation)) > 0.5;

        this.addObstacle(
          x,
          row.z,
          rotated ? 2.6 : 3.6,
          rotated ? 3.6 : 2.6
        );

        shopIndex++;
      }
    }

    // Babu Market: compact enclosed rows in the north-west.
    const babuPositions = [
      [-59, -59], [-51, -59], [-43, -59],
      [-59, -51], [-51, -51], [-43, -51],
      [-59, -43], [-51, -43], [-43, -43]
    ];

    let babuIndex = 0;

    for (const [x, z] of babuPositions) {
      const shop = createShop(
        this.scene,
        x,
        z,
        ['BABU MARKET', 'ETHNIC WEAR', 'SAREE HOUSE'][babuIndex % 3],
        shopColours[babuIndex % shopColours.length],
        babuIndex % 2 ? Math.PI : 0
      );

      this.buildings.push(shop);
      this.addObstacle(x, z, 3.6, 2.6);
      babuIndex++;
    }

    // Permanent street stalls along the shopping lanes.
    const palettes = [
      ['#e85d75', '#f4b942', '#48a9a6'],
      ['#5b70bd', '#e6a6bc', '#e6c95b'],
      ['#4b9b73', '#d85f43', '#e5c2a0'],
      ['#a56ac6', '#e7a94e', '#54a9b7']
    ];

    const stallData = [
      [-32, -48, 0, 'TRENDY TEES'],
      [-8, -48, 1, 'DENIM DEALS'],
      [16, -48, 2, 'BAG BAZAAR'],
      [40, -48, 3, 'STYLE HUB'],

      [-40, -24, 1, 'EXPORT CLOTHES'],
      [-16, -24, 2, 'BARGAIN RACK'],
      [16, -24, 3, 'FASHION FINDS'],
      [40, -24, 0, 'THE TEE SHOP'],

      [-40, 0, 2, 'ACCESSORY BOX'],
      [-16, 0, 0, 'JEWEL STREET'],
      [16, 0, 1, 'BAG CORNER'],
      [40, 0, 3, 'DENIM DEPOT'],

      [-40, 24, 3, 'HOODIE HOUSE'],
      [-16, 24, 1, 'STYLE STOP'],
      [16, 24, 2, 'COLOUR POP'],
      [40, 24, 0, 'THE CLOSET'],

      [-32, 48, 0, 'CHAAT CORNER'],
      [-8, 48, 1, 'SNACK STOP'],
      [16, 48, 2, 'JUICE JUNCTION'],
      [40, 48, 3, 'FOOD EXPRESS']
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

    // Clothing racks and temporary displays
    for (const [x, z, rotation] of [
      [-30, -36, 0],
      [-6, -36, 0],
      [18, -36, 0],
      [42, -36, 0],
      [-30, 12, Math.PI / 2],
      [30, 12, Math.PI / 2],
      [-30, 36, 0],
      [30, 36, 0]
    ]) {
      createClothesRack(this.scene, x, z, rotation);
    }

    // Central pedestrian precinct
    groundPlane(
      this.scene,
      0,
      0,
      19,
      19,
      '#c9b58f',
      0.035
    );

    for (const [x, z] of [
      [-7, -7], [7, -7], [-7, 7], [7, 7]
    ]) {
      const planter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.8, 0.9, 0.55, 8),
        mat('#a96f55')
      );

      planter.position.set(x, 0.28, z);
      this.scene.add(planter);

      const shrub = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.72, 0),
        mat('#54865c')
      );

      shrub.position.set(x, 0.95, z);
      this.scene.add(shrub);
    }

    // Eastern pedestrian precinct
    groundPlane(
      this.scene,
      57,
      0,
      18,
      43,
      '#c7b794',
      0.025
    );

    for (const [x, z] of [
      [52, -16], [62, -16],
      [52, 0], [62, 0],
      [52, 16], [62, 16]
    ]) {
      createTree(this.scene, x, z, 0.75);
    }

    // Food street
    makeSign(
      this.scene,
      'FOOD STREET',
      '#9c513c',
      0,
      5,
      56,
      8
    );

    // Babu Market landmark
    makeSign(
      this.scene,
      'BABU MARKET',
      '#465d77',
      -53,
      6,
      -35,
      8
    );

    // Export lane landmark
    makeSign(
      this.scene,
      'EXPORT LANE',
      '#486b54',
      48,
      5,
      -35,
      8
    );

    // Main market landmark
    makeSign(
      this.scene,
      'SAROJINI MARKET',
      '#39443b',
      0,
      6,
      -66,
      12
    );

    // Entrance gate
    box(this.scene, -12, 2.5, -68, 0.8, 5, 1, mat('#96603d'));
    box(this.scene, 12, 2.5, -68, 0.8, 5, 1, mat('#96603d'));
    box(this.scene, 0, 5.1, -68, 24.5, 0.6, 1.1, mat('#96603d'));

    makeSign(
      this.scene,
      'WELCOME TO SAROJINI',
      '#39443b',
      0,
      5.3,
      -67.35,
      12
    );

    // Parking areas on western and eastern sides
    groundPlane(
      this.scene,
      -62,
      12,
      13,
      30,
      '#99958a',
      0.02
    );

    groundPlane(
      this.scene,
      62,
      45,
      13,
      25,
      '#99958a',
      0.02
    );

    for (let z = 0; z < 27; z += 5) {
      box(
        this.scene,
        -62,
        0.04,
        z,
        11,
        0.025,
        0.07,
        mat('#eee4ce')
      );
    }

    for (let z = 35; z < 58; z += 5) {
      box(
        this.scene,
        62,
        0.04,
        z,
        11,
        0.025,
        0.07,
        mat('#eee4ce')
      );
    }

    makeSign(
      this.scene,
      'PARKING',
      '#465d77',
      -62,
      4,
      -5,
      5
    );

    makeSign(
      this.scene,
      'PARKING',
      '#465d77',
      62,
      4,
      30,
      5
    );

    // Trees around the outer market edges
    for (const [x, z] of [
      [-68, -52], [-68, -20], [-68, 20], [-68, 52],
      [68, -52], [68, -20], [68, 20], [68, 52],
      [-54, 68], [-30, 68], [30, 68], [54, 68]
    ]) {
      createTree(this.scene, x, z, 0.85);
    }

    // Street lights along major cross roads
    for (const z of [-54, -30, -6, 18, 42]) {
      createStreetLamp(this.scene, -6, z);
      createStreetLamp(this.scene, 6, z);
    }

    // Benches in pedestrian precinct
    for (const [x, z] of [
      [52, -7], [62, -7], [52, 8], [62, 8]
    ]) {
      box(
        this.scene,
        x,
        0.55,
        z,
        2.1,
        0.18,
        0.62,
        mat('#8b5c3d')
      );

      box(
        this.scene,
        x - 0.75,
        0.28,
        z,
        0.12,
        0.55,
        0.12,
        mat('#574536')
      );

      box(
        this.scene,
        x + 0.75,
        0.28,
        z,
        0.12,
        0.55,
        0.12,
        mat('#574536')
      );
    }

    // Simple road markings at the main entrance
    for (let x = -8; x <= 8; x += 2) {
      box(
        this.scene,
        x,
        0.035,
        -60,
        1.1,
        0.025,
        0.18,
        mat('#eee4ce')
      );
    }
  }
}
