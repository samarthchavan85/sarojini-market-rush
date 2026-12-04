import * as THREE from 'three';
const colours = ['#e78a62','#4f83a7','#8a6eb1','#d6aa45','#4f9275','#d46b83'];
export class Shopper {
  constructor(scene, index) {
    this.group = new THREE.Group(); this.scene = scene; this.phase = Math.random() * Math.PI * 2;
    const shirt = new THREE.MeshStandardMaterial({ color: colours[index % colours.length] });
    const skin = new THREE.MeshStandardMaterial({ color: '#b98260' });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.65, 3, 6), shirt); body.position.y = 1.05; this.group.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.23, 8, 7), skin); head.position.y = 1.72; this.group.add(head);
    const legs = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.55, 0.25), new THREE.MeshStandardMaterial({ color: '#394653' })); legs.position.y = 0.35; this.group.add(legs);
    this.group.position.set((Math.random() - 0.5) * 7, 0, -25 + Math.random() * 50); scene.add(this.group);
    this.direction = Math.random() > 0.5 ? 1 : -1; this.speed = 0.7 + Math.random() * 0.55;
  }
  update(dt, elapsed) {
    this.group.position.z += this.direction * this.speed * dt;
    this.group.position.x += Math.sin(elapsed * 0.65 + this.phase) * dt * 0.2;
    if (this.group.position.z > 31) this.group.position.z = -31;
    if (this.group.position.z < -31) this.group.position.z = 31;
    this.group.rotation.y = this.direction > 0 ? Math.PI : 0;
    this.group.position.y = Math.abs(Math.sin(elapsed * 5 + this.phase)) * 0.035;
  }
}
