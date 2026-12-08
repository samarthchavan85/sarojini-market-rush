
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
  makeSign(group, label, accentColours[hash % accentColours.length], 0, 5.55, 2.78, 6.8);

  // Decorative signboard border.
  box(group, 0, 6.04, 2.75, 6.95, 0.07, 0.08, trim);
  box(group, 0, 5.06, 2.75, 6.95, 0.07, 0.08, trim);

  return group;
}
