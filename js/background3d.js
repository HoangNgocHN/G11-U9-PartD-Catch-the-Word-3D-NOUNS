/* ============================================================
   3D BACKGROUND — Cyberpunk / Synthwave retrowave
   ============================================================
   Three.js layer chạy phía sau Phaser canvas, tạo chiều sâu
   không gian. Không tương tác với gameplay, chỉ visual.

   Gồm:
   - Starfield (nền sao bay)
   - Neon grid floor (sàn lưới cyberpunk receding)
   - Distant mountain silhouettes (hình xa)
   - Floating wireframe shapes (khối 3D trôi)
   - Ambient neon lights (đèn hồng/cyan xoay)
*/

const Background3D = (function () {
  let scene, camera, renderer, container;
  let stars, grid, mountains, floatingShapes = [];
  let lights = [];
  let clock;

  function init() {
    container = document.getElementById('bg-3d');
    const W = GAME_CONFIG.width;
    const H = GAME_CONFIG.height;

    // Scene + fog
    scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a0118, 0.012);

    // Camera
    camera = new THREE.PerspectiveCamera(65, W / H, 0.1, 1000);
    camera.position.set(0, 8, 25);
    camera.lookAt(0, 2, -10);

    // Renderer (transparent background)
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(W, H);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    clock = new THREE.Clock();

    createLights();
    createStarfield();
    createNeonGrid();
    createMountains();
    createFloatingShapes();
    createSun();

    animate();
  }

  // ============== LIGHTS ==============
  function createLights() {
    scene.add(new THREE.AmbientLight(0x331144, 0.5));

    // Pink key light
    const pink = new THREE.PointLight(0xff2e97, 3, 40);
    pink.position.set(-10, 8, 5);
    scene.add(pink);
    lights.push({ light: pink, speed: 0.4, radius: 15, base: pink.position.clone() });

    // Cyan fill light
    const cyan = new THREE.PointLight(0x00f0ff, 2.5, 40);
    cyan.position.set(10, 6, 5);
    scene.add(cyan);
    lights.push({ light: cyan, speed: 0.5, radius: 12, base: cyan.position.clone() });

    // Purple back light
    const purple = new THREE.PointLight(0xb829ff, 2, 50);
    purple.position.set(0, 4, -15);
    scene.add(purple);
    lights.push({ light: purple, speed: 0.3, radius: 20, base: purple.position.clone() });
  }

  // ============== STARFIELD ==============
  function createStarfield() {
    const count = 2500;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      [1, 1, 1],
      [1, 0.5, 0.9],   // pink-ish
      [0.5, 0.9, 1],   // cyan-ish
      [0.9, 0.7, 1]    // purple-ish
    ];

    for (let i = 0; i < count; i++) {
      positions[i * 3]     = (Math.random() - 0.5) * 200;
      positions[i * 3 + 1] = Math.random() * 80 - 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 200;

      const c = palette[Math.floor(Math.random() * palette.length)];
      colors[i * 3]     = c[0];
      colors[i * 3 + 1] = c[1];
      colors[i * 3 + 2] = c[2];
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color',    new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.25,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending
    });
    stars = new THREE.Points(geo, mat);
    scene.add(stars);
  }

  // ============== NEON GRID FLOOR (retrowave) ==============
  function createNeonGrid() {
    // Plane với grid lines phát sáng
    const size = 200;
    const divisions = 40;
    grid = new THREE.GridHelper(size, divisions, 0xff2e97, 0x00f0ff);
    grid.position.y = -3;
    grid.material.transparent = true;
    grid.material.opacity = 0.5;
    scene.add(grid);

    // Thêm plane đen ở dưới để grid không bị xuyên thấu
    const planeGeo = new THREE.PlaneGeometry(size, size);
    const planeMat = new THREE.MeshBasicMaterial({
      color: 0x050010,
      transparent: true,
      opacity: 0.8
    });
    const plane = new THREE.Mesh(planeGeo, planeMat);
    plane.rotation.x = -Math.PI / 2;
    plane.position.y = -3.1;
    scene.add(plane);
  }

  // ============== DISTANT MOUNTAINS (silhouette) ==============
  function createMountains() {
    const group = new THREE.Group();

    // Vẽ "núi" bằng các tam giác ngẫu nhiên phía xa
    for (let i = 0; i < 25; i++) {
      const width = 3 + Math.random() * 5;
      const height = 4 + Math.random() * 8;
      const shape = new THREE.Shape();
      shape.moveTo(-width / 2, 0);
      shape.lineTo(0, height);
      shape.lineTo(width / 2, 0);
      shape.lineTo(-width / 2, 0);

      const geo = new THREE.ShapeGeometry(shape);
      const mat = new THREE.MeshBasicMaterial({
        color: 0x1a0533,
        transparent: true,
        opacity: 0.9
      });
      const mtn = new THREE.Mesh(geo, mat);
      mtn.position.set((i - 12) * 4, -3, -40 + Math.random() * 10);
      group.add(mtn);

      // Viền phát sáng
      const edges = new THREE.EdgesGeometry(geo);
      const lineMat = new THREE.LineBasicMaterial({
        color: Math.random() > 0.5 ? 0xff2e97 : 0x00f0ff,
        transparent: true,
        opacity: 0.6
      });
      const outline = new THREE.LineSegments(edges, lineMat);
      outline.position.copy(mtn.position);
      group.add(outline);
    }

    mountains = group;
    scene.add(group);
  }

  // ============== FLOATING WIREFRAME SHAPES ==============
  function createFloatingShapes() {
    const shapes = [
      new THREE.IcosahedronGeometry(1.2, 0),
      new THREE.OctahedronGeometry(1.2, 0),
      new THREE.TetrahedronGeometry(1.5, 0),
      new THREE.TorusGeometry(1, 0.3, 8, 16)
    ];

    const colors = [0xff2e97, 0x00f0ff, 0xb829ff, 0xffee00];

    for (let i = 0; i < 8; i++) {
      const geo = shapes[i % shapes.length];
      const mat = new THREE.MeshBasicMaterial({
        color: colors[i % colors.length],
        wireframe: true,
        transparent: true,
        opacity: 0.7
      });
      const mesh = new THREE.Mesh(geo, mat);

      mesh.position.set(
        (Math.random() - 0.5) * 30,
        Math.random() * 10 + 3,
        -10 - Math.random() * 20
      );

      mesh.userData = {
        rotSpeed: {
          x: (Math.random() - 0.5) * 0.01,
          y: (Math.random() - 0.5) * 0.01,
          z: (Math.random() - 0.5) * 0.005
        },
        floatPhase: Math.random() * Math.PI * 2,
        baseY: mesh.position.y
      };

      scene.add(mesh);
      floatingShapes.push(mesh);
    }
  }

  // ============== SYNTHWAVE SUN (đĩa tròn vàng phát sáng xa) ==============
  function createSun() {
    const sunGeo = new THREE.CircleGeometry(8, 64);
    const sunMat = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float time;
        varying vec2 vUv;
        void main() {
          // Gradient từ vàng ấm xuống hồng
          vec3 top = vec3(1.0, 0.9, 0.2);
          vec3 bot = vec3(1.0, 0.18, 0.6);
          vec3 col = mix(bot, top, vUv.y);

          // Stripe pattern (như mặt trời synthwave)
          float stripe = step(0.5, fract((vUv.y + time * 0.05) * 12.0));
          float cut = step(vUv.y, 0.5) * stripe;
          col = mix(col, vec3(0.0), cut * (1.0 - vUv.y * 1.8));

          gl_FragColor = vec4(col, 1.0);
        }
      `,
      transparent: true
    });
    const sun = new THREE.Mesh(sunGeo, sunMat);
    sun.position.set(0, 4, -35);
    scene.add(sun);

    // Lưu để update time uniform
    floatingShapes.push({ userData: { isSun: true, material: sunMat } });
  }

  // ============== ANIMATE LOOP ==============
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Stars slow drift
    if (stars) stars.rotation.y = t * 0.015;

    // Grid scroll forward (retrowave signature move)
    if (grid) {
      grid.position.z = (t * 2) % 5;
    }

    // Floating shapes rotate + bob
    floatingShapes.forEach(mesh => {
      if (mesh.userData.isSun) {
        mesh.userData.material.uniforms.time.value = t;
        return;
      }
      if (mesh.userData.rotSpeed) {
        mesh.rotation.x += mesh.userData.rotSpeed.x;
        mesh.rotation.y += mesh.userData.rotSpeed.y;
        mesh.rotation.z += mesh.userData.rotSpeed.z;
        mesh.position.y = mesh.userData.baseY + Math.sin(t + mesh.userData.floatPhase) * 0.4;
      }
    });

    // Neon lights drift in arcs
    lights.forEach(({ light, speed, radius, base }) => {
      light.position.x = base.x + Math.cos(t * speed) * radius;
      light.position.z = base.z + Math.sin(t * speed) * radius * 0.5;
    });

    // Subtle camera sway (breathing effect)
    camera.position.y = 8 + Math.sin(t * 0.4) * 0.3;
    camera.position.x = Math.sin(t * 0.2) * 0.5;
    camera.lookAt(0, 2, -10);

    renderer.render(scene, camera);
  }

  return { init };
})();
