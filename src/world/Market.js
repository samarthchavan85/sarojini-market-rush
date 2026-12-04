
import * as THREE from 'three';

const mat = (color, roughness = 0.9) =>
  new THREE.MeshStandardMaterial({ color, roughness });

function box(parent, x, y, z, sx, sy, sz, material, cast = true) {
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
  const cloths = palette.map(mat);

  box(g, 0, 0.65, 0, 3.4, 1.3, 1.6, wood);
  box(g, 0, 1.36, 0, 3.55, 0.12, 1.72, mat('#d7b58a'));

  for (let i = 0; i < 8; i++) {
    const c = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.9, 0.06),
      cloths[i % cloths.length]
    );

    c.position.set(-1.25 + i * 0.36, 2.02, -0.25);
    c.rotation.z = i % 2 ? 0.06 : -0.06;
    g.add(c);

    box(g, -1.25 + i * 0.36, 2.52, -0.25,
      0.035, 0.1, 0.035, dark, false);
  }

  box(g, 0, 2.72, 0, 3.9, 0.12, 2.15, mat(palette[0]));
  box(g, 0, 2.83, 0, 0.08, 0.3, 2.15, mat(palette[1]));

  makeSign(g, label, '#333d34', 0, 3.25, 0.83, 3.4);

  return g;
}

export class Market {
  constructor(scene) {
    this.scene = scene;
    this.stalls = [];
    this.playerStall = null;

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
  }

  openPlayerStall(licensed = false) {
    if (!this.playerStall) return false;
    if (this.playerStall.visible) return false;

    this.playerStall.visible = true;
    this.playerStall.userData.isLicensed = licensed;

    return true;
  }

  closePlayerStall() {
    if (!this.playerStall || !this.playerStall.visible) {
      return false;
    }

    this.playerStall.visible = false;
    return true;
  }

  build() {
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(100, 100),
      mat('#c8b99a')
    );

    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.04;
    ground.receiveShadow = true;
    this.scene.add(ground);

    const road = new THREE.Mesh(
      new THREE.PlaneGeometry(12, 70),
      mat('#77736b')
    );

    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0.005, 0);
    this.scene.add(road);

    for (let z = -29; z < 31; z += 6) {
      box(this.scene, 0, 0.018, z,
        0.12, 0.02, 2.2, mat('#e6d9ad'), false);
    }

    const buildingColors = [
      '#d9a77f', '#e4c18f', '#c68f81', '#9eaf91'
    ];

    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const z = -24 + i * 12;

        box(this.scene, side * 10, 3.3, z,
          7, 6.6, 10, mat(buildingColors[i % buildingColors.length]));

        box(this.scene, side * 10, 1.5, z - 5.05,
          3.2, 3, 0.18, mat('#514c43'));

        box(this.scene, side * 10, 3.2, z - 5.18,
          4.1, 0.3, 0.25, mat('#f0d8ae'));
      }
    }

    const palettes = [
      ['#e85d75', '#f4b942', '#48a9a6'],
      ['#5b70bd', '#e6a6bc', '#e6c95b'],
      ['#4b9b73', '#d85f43', '#e5c2a0'],
      ['#a56ac6', '#e7a94e', '#54a9b7']
    ];

    for (let i = 0; i < 4; i++) {
      this.stalls.push(
        createStall(
          this.scene,
          -5.5,
          -17 + i * 11,
          palettes[i],
          ['RANG RANGE', 'DENIM DEN', 'HOODIE HUB', 'STYLE STOP'][i]
        )
      );

      this.stalls.push(
        createStall(
          this.scene,
          5.5,
          -11 + i * 11,
          palettes[(i + 1) % 4],
          ['THE TEE SHOP', 'BLUE JEANS', 'COLOUR POP', 'BARGAIN BOX'][i]
        )
      );
    }

    // Decorative bunting
    for (let z = -24; z <= 24; z += 12) {
      for (let i = 0; i < 9; i++) {
        const flag = new THREE.Mesh(
          new THREE.ConeGeometry(0.22, 0.48, 3),
          mat(['#ed6b55', '#f2c14e', '#5b9b83'][i % 3])
        );

        flag.rotation.z = Math.PI;
        flag.position.set(-5 + i * 1.25,
          5.1 - Math.abs(i - 4) * 0.09, z);

        this.scene.add(flag);
      }
    }

    // Crates, umbrellas and street lamps
    for (let i = 0; i < 10; i++) {
      const side = i % 2 ? 1 : -1;
      const z = -25 + i * 5.4;

      box(this.scene, side * 8.1, 0.38, z,
        0.9, 0.76, 0.8, mat(i % 2 ? '#b67d4e' : '#688d78'));

      const pole = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.08, 3.3, 7),
        mat('#4d514b')
      );

      pole.position.set(side * 7.7, 1.65, z + 1.8);
      this.scene.add(pole);

      const umbrella = new THREE.Mesh(
        new THREE.ConeGeometry(1.5, 0.65, 10),
        mat(i % 2 ? '#df735f' : '#e6bd59')
      );

      umbrella.position.set(side * 7.7, 3.35, z + 1.8);
      this.scene.add(umbrella);
    }

    // Benches and planters
    for (const z of [-20, 0, 20]) {
      box(this.scene, -7.8, 0.55, z,
        1.8, 0.18, 0.65, mat('#8b5c3d'));

      box(this.scene, -8.45, 0.28, z,
        0.12, 0.55, 0.12, mat('#574536'));

      box(this.scene, -7.15, 0.28, z,
        0.12, 0.55, 0.12, mat('#574536'));

      const planter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.48, 0.65, 8),
        mat('#a96f55')
      );

      planter.position.set(8.1, 0.32, z + 2);
      this.scene.add(planter);

      const shrub = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.75, 0),
        mat('#54865c')
      );

      shrub.position.set(8.1, 1.1, z + 2);
      this.scene.add(shrub);
    }
  }
}
