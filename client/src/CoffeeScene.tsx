import { useEffect, useRef } from "react";
import * as THREE from "three";

export function CoffeeScene({ district }: { district: string }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const districtRef = useRef(district);
  districtRef.current = district;

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.display = "block";
    renderer.domElement.style.touchAction = "pan-y";

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xffeeda, 14, 30);
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 60);
    camera.position.set(0, 3.4, 10.5);

    scene.add(new THREE.AmbientLight(0xffe8cc, 0.9));
    const key = new THREE.DirectionalLight(0xfff1dd, 2.2);
    key.position.set(5, 9, 6);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    scene.add(key);
    const rim = new THREE.PointLight(0xe08a3c, 30, 30);
    rim.position.set(-6, 4, -4);
    scene.add(rim);
    const fill = new THREE.PointLight(0xa8c686, 12, 24);
    fill.position.set(6, 2, -3);
    scene.add(fill);

    const world = new THREE.Group();
    scene.add(world);

    // Table — big soft disc
    const table = new THREE.Mesh(
      new THREE.CylinderGeometry(4.6, 4.9, 0.45, 64),
      new THREE.MeshStandardMaterial({ color: 0x8a5a33, roughness: 0.75 }),
    );
    table.position.y = -1.55;
    table.receiveShadow = true;
    world.add(table);
    const tableTop = new THREE.Mesh(
      new THREE.CylinderGeometry(4.65, 4.65, 0.12, 64),
      new THREE.MeshStandardMaterial({ color: 0xa9743f, roughness: 0.6 }),
    );
    tableTop.position.y = -1.28;
    tableTop.receiveShadow = true;
    world.add(tableTop);

    // Saucer (lathe)
    const saucerPts: THREE.Vector2[] = [];
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      saucerPts.push(new THREE.Vector2(0.2 + t * 1.9, Math.pow(t, 2.2) * 0.34));
    }
    const saucer = new THREE.Mesh(
      new THREE.LatheGeometry(saucerPts, 64),
      new THREE.MeshStandardMaterial({ color: 0xfff3e0, roughness: 0.32, side: THREE.DoubleSide }),
    );
    saucer.position.y = -1.22;
    saucer.castShadow = true; saucer.receiveShadow = true;
    world.add(saucer);

    // Cup (lathe profile, rounded)
    const cupPts: THREE.Vector2[] = [];
    const profile: Array<[number, number]> = [
      [0.02, 0], [0.72, 0], [0.86, 0.08], [0.95, 0.35], [1.12, 0.95],
      [1.28, 1.55], [1.34, 1.95], [1.3, 2.05], [1.18, 2.02], [1.14, 1.6], [1.02, 1.0],
    ];
    for (const [x, y] of profile) cupPts.push(new THREE.Vector2(x, y));
    const cup = new THREE.Mesh(
      new THREE.LatheGeometry(cupPts, 72),
      new THREE.MeshStandardMaterial({ color: 0xb85c1e, roughness: 0.35, side: THREE.DoubleSide }),
    );
    cup.position.y = -1.05;
    cup.castShadow = true;
    world.add(cup);

    // Cream band on cup
    const band = new THREE.Mesh(
      new THREE.TorusGeometry(1.3, 0.09, 20, 72),
      new THREE.MeshStandardMaterial({ color: 0xfff3e0, roughness: 0.4 }),
    );
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.62;
    world.add(band);

    // Handle
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.16, 24, 48, Math.PI * 1.25),
      new THREE.MeshStandardMaterial({ color: 0xc96f2e, roughness: 0.38 }),
    );
    handle.position.set(1.42, 0.05, 0);
    handle.rotation.z = -Math.PI * 0.62;
    handle.castShadow = true;
    world.add(handle);

    // Coffee surface with crema swirl texture
    const cnv = document.createElement("canvas");
    cnv.width = cnv.height = 256;
    const g = cnv.getContext("2d")!;
    const grad = g.createRadialGradient(128, 128, 10, 128, 128, 128);
    grad.addColorStop(0, "#8a4b1f"); grad.addColorStop(0.55, "#5d2f12"); grad.addColorStop(1, "#3d1d09");
    g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
    g.strokeStyle = "rgba(232,190,140,0.85)"; g.lineWidth = 7; g.lineCap = "round";
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.arc(128, 128, 22 + i * 20, i * 1.1, i * 1.1 + 3.6);
      g.stroke();
    }
    const coffee = new THREE.Mesh(
      new THREE.CircleGeometry(1.16, 64),
      new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(cnv), roughness: 0.25 }),
    );
    coffee.rotation.x = -Math.PI / 2;
    coffee.position.y = 0.86;
    world.add(coffee);

    // Coffee beans (instanced squashed spheres with centre crease colour)
    const beanGeo = new THREE.SphereGeometry(0.17, 20, 16);
    beanGeo.scale(1, 0.62, 0.78);
    const beans = new THREE.InstancedMesh(
      beanGeo,
      new THREE.MeshStandardMaterial({ color: 0x4a2610, roughness: 0.45 }),
      90,
    );
    const dummy = new THREE.Object3D();
    for (let i = 0; i < 90; i++) {
      const a = Math.random() * Math.PI * 2;
      const r = 2.35 + Math.random() * 2.0;
      dummy.position.set(Math.cos(a) * r, -1.12 + Math.random() * 0.06, Math.sin(a) * r * 0.92);
      dummy.rotation.set(0, Math.random() * Math.PI, 0);
      const s = 0.8 + Math.random() * 0.55;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      beans.setMatrixAt(i, dummy.matrix);
    }
    beans.castShadow = true;
    world.add(beans);

    // Floating beans in air
    const floaters = new THREE.InstancedMesh(beanGeo, new THREE.MeshStandardMaterial({ color: 0x6b3a17, roughness: 0.4 }), 26);
    const floatData = Array.from({ length: 26 }, () => ({
      a: Math.random() * Math.PI * 2, r: 3 + Math.random() * 2.6,
      y: -0.6 + Math.random() * 3.4, sp: 0.25 + Math.random() * 0.6, ph: Math.random() * 6.28,
    }));
    world.add(floaters);

    // Steam — soft sprites rising and swaying
    const steamCanvas = document.createElement("canvas");
    steamCanvas.width = steamCanvas.height = 128;
    const sg = steamCanvas.getContext("2d")!;
    const sgrad = sg.createRadialGradient(64, 64, 4, 64, 64, 62);
    sgrad.addColorStop(0, "rgba(255,250,240,0.85)");
    sgrad.addColorStop(1, "rgba(255,250,240,0)");
    sg.fillStyle = sgrad; sg.fillRect(0, 0, 128, 128);
    const steamTex = new THREE.CanvasTexture(steamCanvas);
    const steams: THREE.Sprite[] = [];
    for (let i = 0; i < 14; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0, depthWrite: false }));
      sp.userData = { t: Math.random(), x: (Math.random() - 0.5) * 0.9, z: (Math.random() - 0.5) * 0.9 };
      scene.add(sp);
      steams.push(sp);
    }

    // Pendant lamps
    const lamps: THREE.Group[] = [];
    for (const [x, z, c] of [[-3.6, -2.2, 0xe8a33d], [0, -3.4, 0x7a9a4e], [3.6, -2.2, 0xc96f2e]] as const) {
      const grp = new THREE.Group();
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.4, 8),
        new THREE.MeshStandardMaterial({ color: 0x5d3a1a, roughness: 0.8 }));
      cord.position.y = 1.7;
      const shade = new THREE.Mesh(new THREE.SphereGeometry(0.55, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.55),
        new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, side: THREE.DoubleSide }));
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 16),
        new THREE.MeshStandardMaterial({ color: 0xffe9bb, emissive: 0xffc46b, emissiveIntensity: 2.4 }));
      bulb.position.y = -0.12;
      grp.add(cord, shade, bulb);
      grp.position.set(x, 3.1, z);
      scene.add(grp);
      lamps.push(grp);
    }

    // District orbs — two glowing spheres that swap prominence
    const orbMat = (color: number) => new THREE.MeshStandardMaterial({ color, roughness: 0.3, emissive: color, emissiveIntensity: 0.25 });
    const orbE = new THREE.Mesh(new THREE.SphereGeometry(0.42, 36, 28), orbMat(0xe08a3c));
    const orbT = new THREE.Mesh(new THREE.SphereGeometry(0.42, 36, 28), orbMat(0x7a9a4e));
    orbE.castShadow = orbT.castShadow = true;
    world.add(orbE, orbT);

    let targetRotY = 0.35, rotY = 0.35, dragging = false, lastX = 0;
    const el = renderer.domElement;
    const onDown = (e: PointerEvent) => { dragging = true; lastX = e.clientX; };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      targetRotY += (e.clientX - lastX) * 0.008;
      lastX = e.clientX;
    };
    const onUp = () => { dragging = false; };
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    const resize = () => {
      const w = mount.clientWidth || 600, h = mount.clientHeight || 480;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.position.z = w < 560 ? 12 : 9.2;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = !!e?.isIntersecting; }, { threshold: 0.02 });
    io.observe(mount);

    let raf = 0;
    const clock = new THREE.Clock();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const t = clock.getElapsedTime();
      const scroll = Math.min(window.scrollY / 700, 1);
      if (!dragging && !reduced) targetRotY += 0.0016;
      rotY += (targetRotY - rotY) * 0.06;
      world.rotation.y = rotY + scroll * 1.4;
      world.position.y = Math.sin(t * 0.9) * 0.08 - scroll * 0.9;
      world.scale.setScalar(1 - scroll * 0.12);
      camera.position.y = 3.4 - scroll * 1.5 + Math.sin(t * 0.5) * 0.12;
      camera.lookAt(0, 0.1, 0);
      lamps.forEach((l, i) => { l.rotation.z = Math.sin(t * 0.8 + i * 2.1) * 0.05; });
      const eOn = districtRef.current !== "Thrissur";
      orbE.position.set(-2.7, 0.4 + Math.sin(t * 1.3) * 0.16, 1.6);
      orbT.position.set(2.7, 0.4 + Math.cos(t * 1.15) * 0.16, 1.6);
      const sE = eOn ? 1.35 : 0.8, sT = eOn ? 0.8 : 1.35;
      orbE.scale.lerp(new THREE.Vector3(sE, sE, sE), 0.07);
      orbT.scale.lerp(new THREE.Vector3(sT, sT, sT), 0.07);
      floatData.forEach((f, i) => {
        const a = f.a + t * 0.07 * f.sp;
        dummy.position.set(Math.cos(a) * f.r, f.y + Math.sin(t * f.sp + f.ph) * 0.28, Math.sin(a) * f.r * 0.8);
        dummy.rotation.set(t * f.sp * 0.6, t * f.sp, 0);
        dummy.scale.setScalar(1.15);
        dummy.updateMatrix();
        floaters.setMatrixAt(i, dummy.matrix);
      });
      floaters.instanceMatrix.needsUpdate = true;
      for (const sp of steams) {
        sp.userData.t += reduced ? 0 : 0.0045;
        if (sp.userData.t > 1) sp.userData.t = 0;
        const k = sp.userData.t as number;
        sp.position.set(
          (sp.userData.x as number) + Math.sin(k * 9 + t) * 0.22 * k,
          1.0 + k * 2.3 - scroll * 0.9,
          sp.userData.z as number,
        );
        const sc = 0.55 + k * 1.5;
        sp.scale.set(sc, sc * 1.25, 1);
        (sp.material as THREE.SpriteMaterial).opacity = Math.sin(k * Math.PI) * 0.5;
      }
      renderer.render(scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      renderer.dispose();
      mount.removeChild(el);
    };
  }, []);

  return <div ref={mountRef} className="h-full w-full" role="img" aria-label="Interactive 3D coffee cup with rising steam — drag to spin it" />;
}
