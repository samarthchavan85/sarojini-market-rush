
import * as THREE from 'three';

const materials = {};

function mat(color, roughness = 0.9) {
  const key = `${color}-${roughness}`;
  if (!materials[key]) {
    materials[key] = new THREE.MeshStandardMaterial({ color, roughness });
  }
  return materials[key];
}

function box(parent, x, y, z, sx, sy, sz, material, cast = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function makeSign(parent, text, color, x, y, z, width = 3.2) {
  const group = new THREE.Group();
  group.position.set(x, y, z);
  parent.add(group);

  box(group, 0, 0, 0, width, 0.78, 0.13, mat(color));

  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;

  const ctx = canvas.getContext('2d');
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 512, 128);
  ctx.fillStyle = '#fff9e9';
  ctx.font = 'bold 54px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 65, 480);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 0.94, 0.68),
    new THREE.MeshBasicMaterial({ map: texture })
  );
  sign.position.z = 0.075;
  group.add(sign);
}

function createStall(scene, x, z, palette, label) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  scene.add(g);

  const wood = mat('#9a6440');
  const dark = mat('#573b2b');

  box(g, 0, 0.65, 0, 3.4, 1.3, 1.6, wood);
  box(g, 0, 1.36, 0, 3.55, 0.12, 1.72, mat('#d7b58a'));

  for (let i = 0; i < 8; i++) {
    const cloth = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.9, 0.06),
      mat(palette[i % palette.length])
    );
    cloth.position.set(-1.25 + i * 0.36, 2.02, -0.25);
    cloth.rotation.z = i % 2 ? 0.06 : -0.06;
    g.add(cloth);

    box(g, -1.25 + i * 0.36, 2.52, -0.25,
      0.035, 0.1, 0.035, dark, false);
  }

  box(g, 0, 2.72, 0, 3.9, 0.12, 2.15, mat(palette[0]));
  box(g, 0, 2.83, 0, 0.08, 0.3, 2.15, mat(palette[1]));
  makeSign(g, label, '#333d34', 0, 3.25, 0.83, 3.4);

  return g;
}

function createBuilding(scene, x, z, color, label, width = 11) {
  const building = new THREE.Group();
  building.position.set(x, 0, z);
  scene.add(building);

  box(building, 0, 3.5, 0, width, 7, 10, mat(color));
  box(building, 0, 1.65, 5.06, width * 0.48, 3.3, 0.16, mat('#514c43'));
  box(building, 0, 3.45, 5.18, width * 0.62, 0.35, 0.22, mat('#f0d8ae'));

  makeSign(building, label, '#39443b', 0, 5.7, 5.2,
    Math.min(width * 0.85, 8));

  return building;
}

function createTree(scene, x, z) {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.24, 2.1, 7),
    mat('#75513a')
  );
  trunk.position.set(x, 1.05, z);
  scene.add(trunk);

  const leaves = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1.35, 0),
    mat('#54865c')
  );
  leaves.position.set(x, 2.7, z);
  scene.add(leaves);
}

export class Market {
  constructor(scene) {
    this.scene = scene;
    this.stalls = [];
    this.buildings = [];
    this.playerStall = null;

    this.placementActive = false;
    this.placementRotation = 0;
    this.worldLimit = 67;

    this.build();
    this.createPlayerStall();
  }

  createPlayerStall() {
    this.playerStall = createStall(
      this.scene,
      -2.5,
      5,
      ['#e85d75', '#f4b942', '#48a9a6'],
      'YOUR STREET STALL'
    );

    this.playerStall.visible = false;
    this.playerStall.userData.isPlayerStall = true;
    this.playerStall.userData.isLicensed = false;
    this.playerStall.userData.isPlacementPreview = false;
  }

  // Start moving the player's stall around the market.
  beginPlayerStallPlacement(x = -2.5, z = 5) {
    if (!this.playerStall || this.playerStall.visible) return false;

    this.placementActive = true;
    this.placementRotation = this.playerStall.rotation.y;

    this.playerStall.position.set(x, 0, z);
    this.playerStall.rotation.y = this.placementRotation;
    this.playerStall.visible = true;
    this.playerStall.userData.isPlacementPreview = true;

    return true;
  }

  // Move the preview. Roads and pedestrian paths are valid locations.
  movePlayerStallPreview(x, z) {
    if (!this.placementActive || !this.playerStall) return false;

    const halfX = 1.95;
    const halfZ = 1.075;

    const limitX = this.worldLimit - halfX;
    const limitZ = this.worldLimit - halfZ;

    this.playerStall.position.x = THREE.MathUtils.clamp(x, -limitX, limitX);
    this.playerStall.position.z = THREE.MathUtils.clamp(z, -limitZ, limitZ);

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
    return true;
  }

  // Check only actual obstructions. Roads and open squares are deliberately allowed.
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

    // Do not allow the new stall to overlap permanent market stalls.
    for (const stall of this.stalls) {
      const dx = Math.abs(x - stall.position.x);
      const dz = Math.abs(z - stall.position.z);

      if (dx < halfX + 1.95 && dz < halfZ + 1.075) {
        return false;
      }
    }

    // Do not allow placement inside market buildings.
    for (const building of this.buildings) {
      const dx = Math.abs(x - building.position.x);
      const dz = Math.abs(z - building.position.z);

      if (dx < halfX + 5.5 && dz < halfZ + 5) {
        return false;
      }
    }

    return true;
  }

  // Confirm placement at the preview's current location.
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
    this.playerStall.userData.isPlacementPreview = false;
    this.playerStall.userData.isLicensed = licensed;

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
    if (!this.playerStall || this.placementActive) return false;
    if (this.playerStall.visible) return false;

    this.playerStall.visible = true;
    this.playerStall.userData.isLicensed = licensed;
    return true;
  }

  closePlayerStall() {
    if (!this.playerStall || !this.playerStall.visible) return false;
    if (this.placementActive) return false;

    this.playerStall.visible = false;
    return true;
  }

  build() {
    // Main ground
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(160, 160),
      mat('#c8b99a')
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.04;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Main north-south shopping street
    const mainRoad = new THREE.Mesh(
      new THREE.PlaneGeometry(17, 140),
      mat('#77736b')
    );
    mainRoad.rotation.x = -Math.PI / 2;
    mainRoad.position.set(0, 0.005, 0);
    this.scene.add(mainRoad);

    // East-west shopping street
    const crossRoad = new THREE.Mesh(
      new THREE.PlaneGeometry(140, 15),
      mat('#77736b')
    );
    crossRoad.rotation.x = -Math.PI / 2;
    crossRoad.position.set(0, 0.008, 0);
    this.scene.add(crossRoad);

    // Road markings
    for (let z = -65; z <= 65; z += 8) {
      box(this.scene, 0, 0.018, z, 0.14, 0.02, 3.2, mat('#e6d9ad'), false);
    }

    for (let x = -65; x <= 65; x += 8) {
      box(this.scene, x, 0.02, 0, 3.2, 0.02, 0.14, mat('#e6d9ad'), false);
    }

    // Market square
    const square = new THREE.Mesh(
      new THREE.PlaneGeometry(30, 30),
      mat('#bbaa8b')
    );
    square.rotation.x = -Math.PI / 2;
    square.position.set(0, 0.025, 0);
    this.scene.add(square);

    for (const side of [-1, 1]) {
      box(this.scene, side * 15, 0.08, 0, 0.35, 0.16, 30, mat('#8e8069'), false);
      box(this.scene, 0, 0.08, side * 15, 30, 0.16, 0.35, mat('#8e8069'), false);
    }

    // Decorative square planters
    for (const [x, z] of [
      [-11, -11], [11, -11], [-11, 11], [11, 11]
    ]) {
      const planter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.9, 0.8, 0.65, 8),
        mat('#a96f55')
      );
      planter.position.set(x, 0.32, z);
      this.scene.add(planter);

      const shrub = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.85, 0),
        mat('#54865c')
      );
      shrub.position.set(x, 1.15, z);
      this.scene.add(shrub);
    }

    const palettes = [
      ['#e85d75', '#f4b942', '#48a9a6'],
      ['#5b70bd', '#e6a6bc', '#e6c95b'],
      ['#4b9b73', '#d85f43', '#e5c2a0'],
      ['#a56ac6', '#e7a94e', '#54a9b7']
    ];

    // 24 permanent market stalls
    const stallData = [
      [-17, -45, 0, 'RANG RANGE'],
      [-17, -29, 1, 'DENIM DEN'],
      [-17, -13, 2, 'HOODIE HUB'],
      [-17, 17, 3, 'STYLE STOP'],
      [-17, 33, 0, 'THE TEE SHOP'],
      [-17, 49, 1, 'BLUE JEANS'],

      [17, -45, 2, 'COLOUR POP'],
      [17, -29, 3, 'BARGAIN BOX'],
      [17, -13, 0, 'ACCESSORY HUB'],
      [17, 17, 1, 'BAG STREET'],
      [17, 33, 2, 'THE JEWEL BOX'],
      [17, 49, 3, 'STYLE CORNER'],

      [-45, -48, 1, 'BABU COLLECTION'],
      [-45, -32, 2, 'FASHION POINT'],
      [-45, -16, 3, 'TREND HOUSE'],
      [-45, 16, 0, 'DAILY DEALS'],

      [45, -48, 2, 'WHOLESALE HUB'],
      [45, -32, 3, 'BULK BARGAINS'],
      [45, -16, 0, 'DENIM DEPOT'],
      [45, 16, 1, 'STOCK HOUSE'],

      [-45, 45, 0, 'CHAAT CORNER'],
      [-29, 45, 1, 'FOOD EXPRESS'],
      [29, 45, 2, 'SNACK STOP'],
      [45, 45, 3, 'JUICE JUNCTION']
    ];

    for (const [x, z, palette, label] of stallData) {
      this.stalls.push(
        createStall(this.scene, x, z, palettes[palette], label)
      );
    }

    // Buildings around the market perimeter
    const buildingColors = [
      '#d9a77f', '#e4c18f', '#c68f81', '#9eaf91', '#d4b4a0'
    ];

    const buildings = [
      [-62, -50, 'BABU MARKET'],
      [-62, -30, 'FASHION HOUSE'],
      [-62, -10, 'TREND STORE'],
      [-62, 30, 'STYLE CENTRE'],
      [-62, 50, 'MARKET SHOP'],

      [62, -50, 'WHOLESALE'],
      [62, -30, 'DENIM WORLD'],
      [62, -10, 'BARGAIN STORE'],
      [62, 30, 'ACCESSORIES'],
      [62, 50, 'MARKET SHOP'],

      [-43, -62, 'SHOPPING HUB'],
      [-22, -62, 'FASHION POINT'],
      [22, -62, 'DAILY DEALS'],
      [43, -62, 'STYLE HOUSE'],

      [-43, 62, 'FOOD CORNER'],
      [-22, 62, 'SNACK HOUSE'],
      [22, 62, 'JUICE BAR'],
      [43, 62, 'FOOD STREET']
    ];

    buildings.forEach(([x, z, label], i) => {
      const building = createBuilding(
        this.scene,
        x,
        z,
        buildingColors[i % buildingColors.length],
        label,
        11
      );
      this.buildings.push(building);
    });

    makeSign(this.scene, 'FOOD STREET', '#9c513c', 0, 5, 48, 7);
    makeSign(this.scene, 'BABU MARKET', '#465d77', -48, 5, -5, 7);
    makeSign(this.scene, 'WHOLESALE ZONE', '#486b54', 48, 5, -5, 8);
    makeSign(this.scene, 'FASHION AVENUE', '#8c5268', -17, 5, -57, 8);

    // Street lights
    for (let i = 0; i < 16; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const z = -58 + Math.floor(i / 2) * 16;

      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.09, 4, 7),
        mat('#4d514b')
      );
      pole.position.set(side * 9.5, 2, z);
      this.scene.add(pole);

      const lamp = new THREE.Mesh(
        new THREE.SphereGeometry(0.3, 8, 6),
        mat('#f3df9c')
      );
      lamp.position.set(side * 9.5, 4.1, z);
      this.scene.add(lamp);
    }

    // Trees
    for (const [x, z] of [
      [-53, -53], [-53, 53], [53, -53], [53, 53],
      [-34, 8], [34, 8], [-34, -8], [34, -8]
    ]) {
      createTree(this.scene, x, z);
    }

    // Benches
    for (const [x, z] of [
      [-10, -19], [10, -19], [-10, 19], [10, 19]
    ]) {
      box(this.scene, x, 0.55, z, 2.2, 0.18, 0.65, mat('#8b5c3d'));
      box(this.scene, x - 0.8, 0.28, z, 0.12, 0.55, 0.12, mat('#574536'));
      box(this.scene, x + 0.8, 0.28, z, 0.12, 0.55, 0.12, mat('#574536'));
    }

    // Entrance landmark
    box(this.scene, 0, 4.2, -72, 22, 0.6, 1, mat('#9a6440'));
    box(this.scene, -10.5, 2, -72, 0.7, 4, 1, mat('#9a6440'));
    box(this.scene, 10.5, 2, -72, 0.7, 4, 1, mat('#9a6440'));
    makeSign(this.scene, 'SAROJINI MARKET', '#39443b', 0, 5, -71.4, 11);

    // Exit landmark
    makeSign(this.scene, 'MARKET EXIT', '#465d77', 0, 4, 72, 7);

    // Parking area
    const parking = new THREE.Mesh(
      new THREE.PlaneGeometry(25, 14),
      mat('#99958a')
    );
    parking.rotation.x = -Math.PI / 2;
    parking.position.set(45, 0.015, 72);
    this.scene.add(parking);

    for (let x = 34; x <= 56; x += 5.5) {
      box(this.scene, x, 0.035, 72, 0.08, 0.025, 12, mat('#eee4ce'), false);
    }
  }
}
