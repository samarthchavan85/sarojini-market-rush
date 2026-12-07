
build() {
  // Sarojini Nagar reconstruction.
  // X: west/east. Negative Z: north.
  // Main shopping precinct occupies the centre.
  // Surrounding neighbourhood is included at lower detail.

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

  // --------------------------------------------------
  // 1. BASE TERRAIN AND SURROUNDING NEIGHBOURHOOD
  // --------------------------------------------------

  groundPlane(scene, 0, 0, 145, 145, '#b9b4a8', -0.05);

  // Main market pedestrian ground.
  groundPlane(scene, 0, 0, 66, 119, '#c9c0ad', -0.025);

  // Surrounding roads.
  createRoad(scene, 0, -67, 145, 5.5);
  createRoad(scene, 0, 64, 145, 6);
  createRoad(scene, -68, 0, 5.5, 130);
  createRoad(scene, 68, 0, 5.5, 130);

  // 2nd Cross Road: surrounding western and eastern sections.
  createRoad(scene, -51, -5, 35, 4.5);
  createRoad(scene, 51, -5, 35, 4.5);

  // 3rd Cross Road.
  createRoad(scene, 0, 62, 140, 5.5);

  // Main approach roads.
  createRoad(scene, -53, -36, 4, 60);
  createRoad(scene, 53, -35, 4, 60);

  // --------------------------------------------------
  // 2. MAIN MARKET BOUNDARY AND INTERNAL LANES
  // --------------------------------------------------

  // Lane G - western edge of the main precinct.
  createRoad(scene, -31, 0, 3.8, 113);

  // Lane D - eastern edge.
  createRoad(scene, 32, 0, 4, 113);

  // Lane C - eastern surrounding connection.
  createRoad(scene, 53, 0, 3.5, 113);

  // Main internal north-south shopping passage.
  createRoad(scene, 2, 0, 4.2, 105);

  // Additional internal connections.
  createRoad(scene, -13, -25, 32, 3.2);
  createRoad(scene, 17, -25, 27, 3.2);
  createRoad(scene, -13, 16, 31, 3.2);
  createRoad(scene, 17, 16, 27, 3.2);

  // --------------------------------------------------
  // 3. BABU MARKET - NORTHWEST
  // --------------------------------------------------

  groundPlane(scene, -49, -48, 30, 25, '#c5bba9', 0.018);

  // Compact shop blocks.
  addShop(-57, -50, 0, 'BABU MARKET');
  addShop(-49, -50, 0, 'FABRIC HOUSE');
  addShop(-41, -50, 0, 'ETHNIC WEAR');

  addShop(-57, -42, Math.PI, 'SAREE HOUSE');
  addShop(-49, -42, Math.PI, 'KIDS WEAR');
  addShop(-41, -42, Math.PI, 'TRADITIONAL WEAR');

  // Connecting pedestrian passage.
  createRoad(scene, -49, -33, 28, 3);

  // --------------------------------------------------
  // 4. NORTHERN EXPORT LANES A AND B
  // --------------------------------------------------

  // Export Lane B.
  createRoad(scene, -1, -43, 62, 3.5);

  // Export Lane A.
  createRoad(scene, 15, -31, 34, 3.5);

  // Export Lane B shop row.
  for (const x of [-24, -16, -8, 0, 8, 16, 24]) {
    addShop(x, -52, 0);
  }

  // Export Lane A shop row.
  for (const x of [-20, -12, -4, 4, 12, 20, 28]) {
    addShop(x, -35, Math.PI);
  }

  // Small northern connecting shopfronts.
  addShop(-25, -27, Math.PI / 2, 'EXPORT COLLECTION');
  addShop(26, -25, -Math.PI / 2, 'SHOE COLLECTION');

  // --------------------------------------------------
  // 5. KESHAV PARK - WESTERN CENTRAL AREA
  // --------------------------------------------------

  groundPlane(scene, -19, -2, 17, 36, '#8fbd91', 0.025);

  // Park paths.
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

  // --------------------------------------------------
  // 6. CENTRAL SHOPPING BLOCKS AND EXPORT LANE D
  // --------------------------------------------------

  // Export Lane D is the important north-south shopping passage.
  createRoad(scene, 2, 0, 4.2, 68);

  // Western central shopping block.
  for (const z of [-20, -12, -4, 4, 12]) {
    addShop(-7, z, Math.PI / 2);
  }

  // Eastern central shopping block.
  for (const z of [-20, -12, -4, 4, 12]) {
    addShop(11, z, -Math.PI / 2);
  }

  // Smaller connecting shop units.
  for (const x of [-5, 3, 11, 19]) {
    addShop(x, -24, 0);
  }

  for (const x of [-5, 3, 11, 19]) {
    addShop(x, 20, Math.PI);
  }

  // --------------------------------------------------
  // 7. TEMPLE-SIDE GREEN OPEN AREA
  // --------------------------------------------------

  groundPlane(scene, 22, -1, 15, 35, '#91c69b', 0.025);

  // Open paths and landscaping.
  createRoad(scene, 22, -1, 2, 30);

  for (const [x, z, scale] of [
    [17, -13, 0.8],
    [27, -13, 0.8],
    [17, 10, 0.85],
    [27, 10, 0.85]
  ]) {
    createTree(scene, x, z, scale);
  }

  // Small temple-like landmark.
  const temple = new THREE.Group();
  temple.position.set(22, 0, -1);
  scene.add(temple);

  box(
    temple,
    0, 1.5, 0,
    5, 3, 5,
    mat('#d7c6a4')
  );

  box(
    temple,
    0, 3.35, 0,
    3.2, 0.7, 3.2,
    mat('#b77c4e')
  );

  box(
    temple,
    0, 4.1, 0,
    0.3, 1, 0.3,
    mat('#a34f3f')
  );

  // --------------------------------------------------
  // 8. SOUTHERN EXPORT LANES E AND F
  // --------------------------------------------------

  // Export Lane E.
  createRoad(scene, 0, 27, 62, 3.5);

  // Export Lane F.
  createRoad(scene, 0, 42, 62, 3.5);

  // Export Lane E shops.
  for (const x of [-23, -15, -7, 1, 9, 17, 25]) {
    addShop(x, 22, 0);
  }

  // Export Lane F shops.
  for (const x of [-22, -14, -6, 2, 10, 18, 26]) {
    addShop(x, 47, Math.PI);
  }

  // Southern connecting shops.
  addShop(-26, 34, Math.PI / 2, 'GARMENT HOUSE');
  addShop(28, 34, -Math.PI / 2, 'ACCESSORY STORE');

  // --------------------------------------------------
  // 9. WESTERN SURROUNDINGS AND PARKING
  // --------------------------------------------------

  // Car parking area west of the market.
  groundPlane(scene, -53, 18, 25, 35, '#a9a59b', 0.02);

  // Parking bays.
  for (let z = 5; z <= 31; z += 7) {
    box(
      scene,
      -53, 0.035, z,
      20, 0.025, 0.08,
      mat('#eee6d4')
    );
  }

  makeSign(
    scene,
    'CAR PARK',
    '#465d77',
    -53, 4, 0,
    5
  );

  // Western food and shopping pocket.
  addShop(-57, 43, 0, 'FOOD CORNER');
  addShop(-49, 43, 0, 'SOUTH SQUARE');
  addShop(-41, 43, 0, 'SHOPPING CENTRE');

  // Small pedestrian route between western shops and main market.
  createRoad(scene, -36, 35, 3, 32);

  // --------------------------------------------------
  // 10. EASTERN SURROUNDINGS AND BC BLOCK PARK
  // --------------------------------------------------

  groundPlane(scene, 53, -48, 23, 22, '#91c69b', 0.025);

  for (const [x, z] of [
    [46, -54],
    [59, -54],
    [46, -42],
    [59, -42]
  ]) {
    createTree(scene, x, z, 0.75);
  }

  makeSign(
    scene,
    'BC BLOCK PARK',
    '#466b4b',
    53, 4, -48,
    6
  );

  // Eastern surrounding commercial buildings.
  addShop(60, -22, Math.PI / 2, 'LOCAL SHOPS');
  addShop(60, -14, Math.PI / 2, 'DAIRY SHOP');
  addShop(60, 5, Math.PI / 2, 'SERVICE CENTRE');

  // Parking / access area near the eastern side.
  groundPlane(scene, 53, 31, 22, 23, '#a9a59b', 0.02);

  for (let z = 23; z <= 39; z += 6) {
    box(
      scene,
      53, 0.035, z,
      17, 0.025, 0.08,
      mat('#eee6d4')
    );
  }

  // --------------------------------------------------
  // 11. METRO APPROACH AND SOUTH-EAST SURROUNDINGS
  // --------------------------------------------------

  // Road connecting the market surroundings to the metro side.
  createRoad(scene, 53, 57, 35, 4);

  // Simplified metro entrance landmark.
  const metro = new THREE.Group();
  metro.position.set(56, 0, 52);
  scene.add(metro);

  box(
    metro,
    0, 1.5, 0,
    8, 3, 5,
    mat('#d7d9d6')
  );

  box(
    metro,
    0, 3.1, 0,
    8.5, 0.25, 5.5,
    mat('#4c718d')
  );

  makeSign(
    metro,
    'SAROJINI NAGAR METRO',
    '#315c80',
    0, 3.6, 2.65,
    7.5
  );

  // --------------------------------------------------
  // 12. STREET VENDORS AND CLOTHING DISPLAYS
  // --------------------------------------------------

  const palettes = [
    ['#e85d75', '#f4b942', '#48a9a6'],
    ['#5b70bd', '#e6a6bc', '#e6c95b'],
    ['#4b9b73', '#d85f43', '#e5c2a0'],
    ['#a56ac6', '#e7a94e', '#54a9b7']
  ];

  // Keep temporary stalls along selected edges.
  // Main pedestrian routes remain open.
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
    const stall = createStall(
      scene,
      x,
      z,
      palettes[palette],
      label
    );

    this.stalls.push(stall);
  }

  // Clothing displays in shop forecourts.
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

  // --------------------------------------------------
  // 13. STREET FURNITURE AND LIGHTING
  // --------------------------------------------------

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

  // --------------------------------------------------
  // 14. MARKET WAYFINDING SIGNS
  // --------------------------------------------------

  makeSign(
    scene,
    'SAROJINI NAGAR MARKET',
    '#9a3d32',
    0, 6, -61,
    12
  );

  makeSign(
    scene,
    'BABU MARKET',
    '#465d77',
    -49, 5, -34,
    7
  );

  makeSign(
    scene,
    'EXPORT LANE B',
    '#486b54',
    -7, 5, -43,
    7
  );

  makeSign(
    scene,
    'EXPORT LANE A',
    '#486b54',
    19, 5, -31,
    7
  );

  makeSign(
    scene,
    'EXPORT LANE D',
    '#486b54',
    5, 5, 8,
    7
  );

  makeSign(
    scene,
    'EXPORT LANE E',
    '#486b54',
    12, 5, 27,
    7
  );

  makeSign(
    scene,
    'EXPORT LANE F',
    '#486b54',
    -12, 5, 42,
    7
  );

  // --------------------------------------------------
  // 15. ROAD MARKINGS
  // --------------------------------------------------

  // 3rd Cross Road markings.
  for (let x = -15; x <= 15; x += 3) {
    box(
      scene,
      x, 0.035, 62,
      1.5, 0.025, 0.15,
      mat('#eee6d4')
    );
  }

  // 2nd Cross Road markings.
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

  // Main market entrance approach.
  createRoad(scene, 0, 58, 18, 5);

  // Keep the map boundary within the existing world limit.
}
