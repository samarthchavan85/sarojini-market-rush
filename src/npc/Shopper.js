
import * as THREE from 'three';

const colours = [
  '#e78a62',
  '#4f83a7',
  '#8a6eb1',
  '#d6aa45',
  '#4f9275',
  '#d46b83'
];

const LANES = [
  { minX: -55, maxX: -22, minZ: -60, maxZ: 60 },
  { minX: 22, maxX: 55, minZ: -60, maxZ: 60 },
  { minX: -60, maxX: 60, minZ: -55, maxZ: -22 },
  { minX: -60, maxX: 60, minZ: 22, maxZ: 55 }
];

export class Shopper {
  constructor(scene, index) {
    this.group = new THREE.Group();
    this.scene = scene;

    this.phase = Math.random() * Math.PI * 2;

    this.lane = LANES[index % LANES.length];

    const shirt = new THREE.MeshStandardMaterial({
      color: colours[index % colours.length]
    });

    const skin = new THREE.MeshStandardMaterial({
      color: '#b98260'
    });

    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.28, 0.65, 3, 6),
      shirt
    );

    body.position.y = 1.05;
    this.group.add(body);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.23, 8, 7),
      skin
    );

    head.position.y = 1.72;
    this.group.add(head);

    const legs = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.55, 0.25),
      new THREE.MeshStandardMaterial({
        color: '#394653'
      })
    );

    legs.position.y = 0.35;
    this.group.add(legs);

    this.group.position.set(
      THREE.MathUtils.randFloat(
        this.lane.minX,
        this.lane.maxX
      ),
      0,
      THREE.MathUtils.randFloat(
        this.lane.minZ,
        this.lane.maxZ
      )
    );

    scene.add(this.group);

    this.direction = Math.random() > 0.5 ? 1 : -1;
    this.speed = 0.7 + Math.random() * 0.55;

    this.axis = index % 2 === 0 ? 'z' : 'x';
  }

  update(dt, elapsed) {
    if (this.axis === 'z') {
      this.group.position.z += this.direction * this.speed * dt;

      if (this.group.position.z > this.lane.maxZ) {
        this.group.position.z = this.lane.minZ;
      }

      if (this.group.position.z < this.lane.minZ) {
        this.group.position.z = this.lane.maxZ;
      }
    } else {
      this.group.position.x += this.direction * this.speed * dt;

      if (this.group.position.x > this.lane.maxX) {
        this.group.position.x = this.lane.minX;
      }

      if (this.group.position.x < this.lane.minX) {
        this.group.position.x = this.lane.maxX;
      }
    }

    this.group.position.x +=
      Math.sin(elapsed * 0.65 + this.phase) * dt * 0.2;

    this.group.rotation.y =
      this.direction > 0
        ? (this.axis === 'z' ? Math.PI : Math.PI / 2)
        : (this.axis === 'z' ? 0 : -Math.PI / 2);

    this.group.position.y =
      Math.abs(Math.sin(elapsed * 5 + this.phase)) * 0.035;
  }
}
