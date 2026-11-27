"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/components/fx/usePrefersReducedMotion";

/**
 * RobotWorkspace3D
 * An adorable, premium 3D miniature developer workspace featuring "Byte",
 * the cute computer robot who develops and maintains BBA Easy Notes.
 *
 * Features:
 * - 3D retro-modern computer robot with an animated expressive facial screen:
 *   blinking, looking around, squinting, heart-eyes, and celebration.
 * - Interactive coffee cup with procedural steam and raycasting detection.
 * - Stack of study books, miniature server with spinning fan & glowing LEDs,
 *   keyboard, mouse, and potted succulent.
 * - Gentle mouse tracking: the robot monitor looks toward the cursor!
 * - When idle, it glances down at the coffee cup and gestures.
 * - Joyful celebration mode with heart eyes and floating confetti.
 */
export default function RobotWorkspace3D({
  onCoffeeClick,
  isCelebrating = false,
  speechText = "Psst... Can you buy me a coffee? ☕",
  className = "",
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [isHoveringCoffee, setIsHoveringCoffee] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);
  const prefersReducedMotion = usePrefersReducedMotion();

  // Reference to trigger celebration inside Three.js
  const celebrationRef = useRef(isCelebrating);
  celebrationRef.current = isCelebrating;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let gl;
    try {
      gl =
        canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl");
    } catch {
      setWebglSupported(false);
      return;
    }

    if (!gl) {
      setWebglSupported(false);
      return;
    }

    let isMounted = true;
    let animationFrameId;
    let renderer;
    let scene;
    let camera;

    import("three")
      .then((THREE) => {
        if (!isMounted || !canvasRef.current || !containerRef.current) return;

        const container = containerRef.current;
        const width = container.clientWidth || 900;
        const height = container.clientHeight || 700;

        // 1. Scene
        scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0xfaf8f5, 0.024);

        // 2. Camera Setup
        camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
        camera.position.set(0, 4.8, 11.5);
        camera.lookAt(0, 1.2, 0);

        // 3. Renderer
        renderer = new THREE.WebGLRenderer({
          canvas: canvasRef.current,
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        // 4. Soft Studio Lighting
        const ambientLight = new THREE.AmbientLight(0xfff7ed, 1.2);
        scene.add(ambientLight);

        // Key Light (Warm daylight)
        const keyLight = new THREE.DirectionalLight(0xffedd5, 1.8);
        keyLight.position.set(6, 12, 8);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.width = 2048;
        keyLight.shadow.mapSize.height = 2048;
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.camera.near = 0.5;
        keyLight.shadow.camera.far = 25;
        keyLight.shadow.camera.left = -5;
        keyLight.shadow.camera.right = 5;
        keyLight.shadow.camera.top = 5;
        keyLight.shadow.camera.bottom = -5;
        keyLight.shadow.radius = 3.5;
        scene.add(keyLight);

        // Soft Cool Rim Light
        const rimLight = new THREE.DirectionalLight(0xbae6fd, 0.9);
        rimLight.position.set(-8, 7, -7);
        scene.add(rimLight);

        // Fill Light
        const fillLight = new THREE.DirectionalLight(0xfff1f2, 0.5);
        fillLight.position.set(0, 2, 8);
        scene.add(fillLight);

        // Coffee Mug Warm Glow Spot
        const coffeeSpot = new THREE.SpotLight(0xf59e0b, 1.8, 6, Math.PI / 4, 0.5, 1);
        coffeeSpot.position.set(1.6, 3.2, 1.2);
        coffeeSpot.target.position.set(1.4, 1.2, 0.6);
        scene.add(coffeeSpot);
        scene.add(coffeeSpot.target);

        // 5. Materials (Clay-Render Studio Aesthetic)
        const clayMat = (color, roughness = 0.45, metalness = 0.05) =>
          new THREE.MeshStandardMaterial({
            color,
            roughness,
            metalness,
          });

        const matComputerBody = clayMat(0xf4f1ea, 0.38, 0.05); // Warm cream clay chassis
        const matComputerBezel = clayMat(0x1e293b, 0.35, 0.2); // Sleek screen frame
        const matDesk = clayMat(0xdfd8c8, 0.45, 0.03); // Natural sand/wood clay
        const matKeyboard = clayMat(0xe2ded4, 0.4, 0.1);
        const matKeys = clayMat(0x334155, 0.5);
        const matMug = clayMat(0xe11d48, 0.3, 0.05); // Crimson ceramic
        const matSaucer = clayMat(0xffffff, 0.35);
        const matCoffee = clayMat(0x3e2723, 0.2, 0.1);
        const matServer = clayMat(0x0f172a, 0.3, 0.4);
        const matPlantPot = clayMat(0xea580c, 0.65);
        const matLeaves = clayMat(0x10b981, 0.55);
        const matAntennaBall = new THREE.MeshStandardMaterial({
          color: 0x10b981,
          emissive: 0x10b981,
          emissiveIntensity: 0.6,
          roughness: 0.2,
        });

        // 6. World Container
        const worldGroup = new THREE.Group();
        scene.add(worldGroup);

        // 6.1 Floating Studio Desk Surface
        const deskTopGeom = new THREE.BoxGeometry(7.2, 0.3, 4.4);
        const deskTop = new THREE.Mesh(deskTopGeom, matDesk);
        deskTop.position.set(0, 0.9, 0);
        deskTop.receiveShadow = true;
        deskTop.castShadow = true;
        worldGroup.add(deskTop);

        // Soft Shadow Plane under Desk
        const shadowPlane = new THREE.Mesh(
          new THREE.PlaneGeometry(10, 8),
          new THREE.MeshBasicMaterial({
            color: 0x000000,
            transparent: true,
            opacity: 0.09,
          })
        );
        shadowPlane.rotation.x = -Math.PI / 2;
        shadowPlane.position.y = 0.74;
        worldGroup.add(shadowPlane);

        // 6.2 The Adorable Computer Robot ("Byte")
        const robotGroup = new THREE.Group();
        robotGroup.position.set(-0.4, 1.05, -0.1);
        worldGroup.add(robotGroup);

        // Robot Stand Base
        const standBaseGeom = new THREE.CylinderGeometry(0.55, 0.65, 0.12, 32);
        const standBase = new THREE.Mesh(standBaseGeom, matComputerBody);
        standBase.position.y = 0.06;
        standBase.castShadow = true;
        robotGroup.add(standBase);

        // Swivel Neck Arm
        const neckGeom = new THREE.CylinderGeometry(0.18, 0.18, 0.45, 20);
        const neck = new THREE.Mesh(neckGeom, clayMat(0x475569, 0.3, 0.4));
        neck.position.y = 0.34;
        neck.castShadow = true;
        robotGroup.add(neck);

        // Robot Monitor Head Group (Tilts and Looks around)
        const headGroup = new THREE.Group();
        headGroup.position.set(0, 1.25, 0);
        robotGroup.add(headGroup);

        // Monitor Clay Chassis (Rounded Box)
        const monitorChassisGeom = new THREE.BoxGeometry(2.3, 1.85, 1.1);
        const monitorChassis = new THREE.Mesh(monitorChassisGeom, matComputerBody);
        monitorChassis.castShadow = true;
        monitorChassis.receiveShadow = true;
        headGroup.add(monitorChassis);

        // Monitor Bezel Frame (Front rim)
        const bezelGeom = new THREE.BoxGeometry(2.1, 1.65, 0.08);
        const bezel = new THREE.Mesh(bezelGeom, matComputerBezel);
        bezel.position.set(0, 0.02, 0.54);
        headGroup.add(bezel);

        // Robot Antenna on top
        const antRodGeom = new THREE.CylinderGeometry(0.025, 0.025, 0.45, 12);
        const antRod = new THREE.Mesh(antRodGeom, clayMat(0x94a3b8, 0.2, 0.6));
        antRod.position.set(0, 1.15, 0);
        headGroup.add(antRod);

        const antBallGeom = new THREE.SphereGeometry(0.12, 16, 16);
        const antBall = new THREE.Mesh(antBallGeom, matAntennaBall);
        antBall.position.set(0, 1.4, 0);
        headGroup.add(antBall);

        // Dynamic Robot Screen Face Canvas Texture
        const screenCanvas = document.createElement("canvas");
        screenCanvas.width = 512;
        screenCanvas.height = 384;
        const faceCtx = screenCanvas.getContext("2d");
        const faceTexture = new THREE.CanvasTexture(screenCanvas);
        faceTexture.minFilter = THREE.LinearFilter;

        const screenGeom = new THREE.PlaneGeometry(1.95, 1.5);
        const matFaceScreen = new THREE.MeshBasicMaterial({ map: faceTexture });
        const screenMesh = new THREE.Mesh(screenGeom, matFaceScreen);
        screenMesh.position.set(0, 0.02, 0.59);
        headGroup.add(screenMesh);

        // 6.3 Robot Keyboard & Mouse
        const kbGeom = new THREE.BoxGeometry(1.5, 0.05, 0.65);
        const keyboard = new THREE.Mesh(kbGeom, matKeyboard);
        keyboard.position.set(-0.4, 1.08, 1.15);
        keyboard.castShadow = true;
        worldGroup.add(keyboard);

        // Key Rows Detail
        for (let r = 0; r < 3; r++) {
          const keyRowGeom = new THREE.BoxGeometry(1.3, 0.02, 0.12);
          const keyRow = new THREE.Mesh(keyRowGeom, matKeys);
          keyRow.position.set(-0.4, 1.11, 0.98 + r * 0.16);
          worldGroup.add(keyRow);
        }

        // Pebble Mouse
        const mouseGeom = new THREE.SphereGeometry(0.14, 16, 16);
        const mouse = new THREE.Mesh(mouseGeom, matKeyboard);
        mouse.scale.set(1, 0.5, 1.4);
        mouse.position.set(0.7, 1.1, 1.15);
        mouse.castShadow = true;
        worldGroup.add(mouse);

        // 6.4 The Interactive Coffee Cup Corner
        const coffeeGroup = new THREE.Group();
        coffeeGroup.position.set(1.5, 1.05, 0.5);
        worldGroup.add(coffeeGroup);

        // Saucer
        const saucerGeom = new THREE.CylinderGeometry(0.48, 0.38, 0.05, 32);
        const saucer = new THREE.Mesh(saucerGeom, matSaucer);
        saucer.position.y = 0.025;
        saucer.receiveShadow = true;
        coffeeGroup.add(saucer);

        // Ceramic Mug
        const mugGeom = new THREE.CylinderGeometry(0.3, 0.24, 0.58, 32);
        const mug = new THREE.Mesh(mugGeom, matMug);
        mug.position.y = 0.32;
        mug.castShadow = true;
        coffeeGroup.add(mug);

        // Mug Handle
        const handleGeom = new THREE.TorusGeometry(0.16, 0.045, 14, 28, Math.PI);
        const handle = new THREE.Mesh(handleGeom, matMug);
        handle.rotation.z = -Math.PI / 2;
        handle.position.set(-0.3, 0.32, 0);
        coffeeGroup.add(handle);

        // Coffee Liquid Surface
        const coffeeLiquidGeom = new THREE.CircleGeometry(0.28, 24);
        const coffeeLiquid = new THREE.Mesh(coffeeLiquidGeom, matCoffee);
        coffeeLiquid.rotation.x = -Math.PI / 2;
        coffeeLiquid.position.y = 0.56;
        coffeeGroup.add(coffeeLiquid);

        // Interactive Raycast Click Target (Invisible Expanded Cylinder)
        const hitTargetGeom = new THREE.CylinderGeometry(0.65, 0.65, 1.1, 16);
        const hitTargetMat = new THREE.MeshBasicMaterial({
          visible: false,
        });
        const coffeeHitTarget = new THREE.Mesh(hitTargetGeom, hitTargetMat);
        coffeeHitTarget.position.y = 0.45;
        coffeeHitTarget.userData = { isCoffee: true };
        coffeeGroup.add(coffeeHitTarget);

        // Procedural Coffee Steam Particle System
        const steamCount = 30;
        const steamGeom = new THREE.BufferGeometry();
        const steamPos = new Float32Array(steamCount * 3);
        for (let i = 0; i < steamCount; i++) {
          steamPos[i * 3] = (Math.random() - 0.5) * 0.15;
          steamPos[i * 3 + 1] = 0.65 + Math.random() * 0.8;
          steamPos[i * 3 + 2] = (Math.random() - 0.5) * 0.15;
        }
        steamGeom.setAttribute("position", new THREE.BufferAttribute(steamPos, 3));
        const steamMat = new THREE.PointsMaterial({
          color: 0xffffff,
          size: 0.1,
          transparent: true,
          opacity: 0.5,
          blending: THREE.AdditiveBlending,
        });
        const steamParticles = new THREE.Points(steamGeom, steamMat);
        coffeeGroup.add(steamParticles);

        // 6.5 Miniature Website Infrastructure Server
        const serverGroup = new THREE.Group();
        serverGroup.position.set(-2.5, 1.05, -0.6);
        worldGroup.add(serverGroup);

        const serverGeom = new THREE.BoxGeometry(0.85, 1.7, 1.1);
        const server = new THREE.Mesh(serverGeom, matServer);
        server.position.y = 0.85;
        server.castShadow = true;
        serverGroup.add(server);

        // Fan Grill
        const fanGeom = new THREE.CylinderGeometry(0.24, 0.24, 0.04, 24);
        const fan = new THREE.Mesh(fanGeom, clayMat(0x1e293b, 0.3));
        fan.rotation.z = Math.PI / 2;
        fan.position.set(0.44, 1.15, 0);
        serverGroup.add(fan);

        const fanBladeGeom = new THREE.BoxGeometry(0.02, 0.38, 0.08);
        const bladeMat = clayMat(0x0284c7, 0.4);
        const blade1 = new THREE.Mesh(fanBladeGeom, bladeMat);
        const blade2 = new THREE.Mesh(fanBladeGeom, bladeMat);
        blade2.rotation.x = Math.PI / 2;
        fan.add(blade1);
        fan.add(blade2);

        // Blinking Server LEDs
        const ledGreen = new THREE.Mesh(
          new THREE.SphereGeometry(0.04, 12, 12),
          new THREE.MeshBasicMaterial({ color: 0x10b981 })
        );
        ledGreen.position.set(0.44, 0.55, 0.25);
        serverGroup.add(ledGreen);

        const ledBlue = new THREE.Mesh(
          new THREE.SphereGeometry(0.04, 12, 12),
          new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
        );
        ledBlue.position.set(0.44, 0.43, 0.25);
        serverGroup.add(ledBlue);

        // 6.6 Stack of BBA Study Books
        const createBook = (w, h, d, color, x, y, z, rotY) => {
          const bg = new THREE.Group();
          bg.position.set(x, y, z);
          bg.rotation.y = rotY;

          const cover = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), clayMat(color, 0.5));
          cover.castShadow = true;
          bg.add(cover);

          const pages = new THREE.Mesh(
            new THREE.BoxGeometry(w * 0.95, h * 0.78, d * 0.94),
            clayMat(0xffffff, 0.8)
          );
          pages.position.x = 0.02;
          bg.add(pages);

          worldGroup.add(bg);
          return bg;
        };

        createBook(0.95, 0.15, 1.25, 0xc026d3, -2.1, 1.12, 0.8, 0.25); // TU Magenta
        createBook(0.9, 0.14, 1.2, 0x2563eb, -2.08, 1.27, 0.82, -0.15); // PU Blue
        createBook(0.85, 0.13, 1.15, 0xf59e0b, -2.12, 1.41, 0.78, 0.35); // Gold

        // 6.7 Potted Succulent
        const pot = new THREE.Mesh(
          new THREE.CylinderGeometry(0.22, 0.16, 0.32, 20),
          matPlantPot
        );
        pot.position.set(2.4, 1.21, -0.8);
        pot.castShadow = true;
        worldGroup.add(pot);

        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), matLeaves);
        leaf.scale.set(1.3, 1.8, 1.3);
        leaf.position.set(2.4, 1.46, -0.8);
        worldGroup.add(leaf);

        // 6.8 Floating Confetti Particles (for celebration)
        const confettiCount = 60;
        const confettiGeom = new THREE.BufferGeometry();
        const confettiPos = new Float32Array(confettiCount * 3);
        const confettiVel = [];

        for (let i = 0; i < confettiCount; i++) {
          confettiPos[i * 3] = (Math.random() - 0.5) * 6;
          confettiPos[i * 3 + 1] = 1.0 + Math.random() * 4;
          confettiPos[i * 3 + 2] = (Math.random() - 0.5) * 4;
          confettiVel.push({
            vy: 0.02 + Math.random() * 0.04,
            rot: (Math.random() - 0.5) * 0.1,
          });
        }
        confettiGeom.setAttribute("position", new THREE.BufferAttribute(confettiPos, 3));
        const confettiMat = new THREE.PointsMaterial({
          color: 0xf59e0b,
          size: 0.14,
          transparent: true,
          opacity: 0,
        });
        const confetti = new THREE.Points(confettiGeom, confettiMat);
        worldGroup.add(confetti);

        // 7. Raycasting Setup for Interactive Coffee Cup
        const raycaster = new THREE.Raycaster();
        const mouse2D = new THREE.Vector2();

        let targetLookX = 0;
        let targetLookY = 0;
        let isHoveredOnCoffee = false;

        const onPointerMove = (e) => {
          const rect = container.getBoundingClientRect();
          const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
          const clientY = e.clientY || (e.touches && e.touches[0].clientY) || 0;

          mouse2D.x = ((clientX - rect.left) / rect.width) * 2 - 1;
          mouse2D.y = -((clientY - rect.top) / rect.height) * 2 + 1;

          targetLookX = mouse2D.x * 0.35;
          targetLookY = -mouse2D.y * 0.2;

          raycaster.setFromCamera(mouse2D, camera);
          const intersects = raycaster.intersectObjects([coffeeHitTarget]);

          if (intersects.length > 0) {
            if (!isHoveredOnCoffee) {
              isHoveredOnCoffee = true;
              setIsHoveringCoffee(true);
            }
          } else {
            if (isHoveredOnCoffee) {
              isHoveredOnCoffee = false;
              setIsHoveringCoffee(false);
            }
          }
        };

        const onPointerDown = () => {
          raycaster.setFromCamera(mouse2D, camera);
          const intersects = raycaster.intersectObjects([coffeeHitTarget]);
          if (intersects.length > 0 && onCoffeeClick) {
            onCoffeeClick();
          }
        };

        window.addEventListener("mousemove", onPointerMove);
        container.addEventListener("mousedown", onPointerDown);
        container.addEventListener("touchstart", onPointerDown, { passive: true });

        // 8. Robot Screen Face Rendering Function
        let blinkPhase = 0;
        let lookState = "idle"; // "idle" | "lookCoffee" | "celebrate" | "hover"

        const drawRobotFace = (time) => {
          if (!faceCtx) return;

          // Background retro terminal screen
          faceCtx.fillStyle = "#0F172A";
          faceCtx.fillRect(0, 0, 512, 384);

          // Digital scanlines
          faceCtx.fillStyle = "rgba(255, 255, 255, 0.03)";
          for (let y = 0; y < 384; y += 8) {
            faceCtx.fillRect(0, y, 512, 4);
          }

          // Blushing cheeks
          faceCtx.fillStyle = "rgba(244, 63, 94, 0.4)";
          faceCtx.beginPath();
          faceCtx.ellipse(110, 260, 32, 18, 0, 0, Math.PI * 2);
          faceCtx.fill();
          faceCtx.beginPath();
          faceCtx.ellipse(402, 260, 32, 18, 0, 0, Math.PI * 2);
          faceCtx.fill();

          // Blinking calculation (blink every 3.5 seconds)
          blinkPhase = (time % 3.5);
          const isBlinking = blinkPhase > 3.35;

          // Eye styles based on states
          if (celebrationRef.current) {
            // Heart Eyes during Celebration!
            faceCtx.fillStyle = "#F43F5E";
            faceCtx.font = "bold 96px sans-serif";
            faceCtx.fillText("❤️", 120, 220);
            faceCtx.fillText("❤️", 310, 220);

            // Joyful open smiling mouth
            faceCtx.strokeStyle = "#38BDF8";
            faceCtx.lineWidth = 14;
            faceCtx.lineCap = "round";
            faceCtx.beginPath();
            faceCtx.arc(256, 260, 48, 0.15 * Math.PI, 0.85 * Math.PI, false);
            faceCtx.stroke();
          } else if (isHoveredOnCoffee) {
            // Excited Wide Glowing Eyes + Happy Mouth
            faceCtx.fillStyle = "#38BDF8";
            faceCtx.shadowColor = "#38BDF8";
            faceCtx.shadowBlur = 18;

            // Big rounded friendly eyes
            faceCtx.beginPath();
            faceCtx.ellipse(170, 180, 42, 54, 0, 0, Math.PI * 2);
            faceCtx.fill();
            faceCtx.beginPath();
            faceCtx.ellipse(342, 180, 42, 54, 0, 0, Math.PI * 2);
            faceCtx.fill();

            // Pupil highlights
            faceCtx.fillStyle = "#FFFFFF";
            faceCtx.beginPath();
            faceCtx.arc(180, 168, 14, 0, Math.PI * 2);
            faceCtx.arc(352, 168, 14, 0, Math.PI * 2);
            faceCtx.fill();

            // Happy open mouth
            faceCtx.shadowBlur = 0;
            faceCtx.strokeStyle = "#38BDF8";
            faceCtx.lineWidth = 12;
            faceCtx.beginPath();
            faceCtx.arc(256, 255, 36, 0.1 * Math.PI, 0.9 * Math.PI, false);
            faceCtx.stroke();
          } else if (isBlinking) {
            // Closed eyes slit
            faceCtx.strokeStyle = "#38BDF8";
            faceCtx.lineWidth = 12;
            faceCtx.lineCap = "round";
            faceCtx.beginPath();
            faceCtx.moveTo(130, 180);
            faceCtx.lineTo(210, 180);
            faceCtx.moveTo(302, 180);
            faceCtx.lineTo(382, 180);
            faceCtx.stroke();
          } else {
            // Normal Cute Robot Eyes
            faceCtx.fillStyle = "#38BDF8";
            faceCtx.shadowColor = "#38BDF8";
            faceCtx.shadowBlur = 16;

            // Eyeball Pills
            faceCtx.beginPath();
            faceCtx.roundRect(135, 140, 70, 95, 35);
            faceCtx.fill();
            faceCtx.beginPath();
            faceCtx.roundRect(307, 140, 70, 95, 35);
            faceCtx.fill();

            // White Glimmer Highlights
            faceCtx.fillStyle = "#FFFFFF";
            faceCtx.beginPath();
            faceCtx.arc(175, 165, 12, 0, Math.PI * 2);
            faceCtx.arc(347, 165, 12, 0, Math.PI * 2);
            faceCtx.fill();

            // Gentle cute smile
            faceCtx.shadowBlur = 0;
            faceCtx.strokeStyle = "#38BDF8";
            faceCtx.lineWidth = 10;
            faceCtx.lineCap = "round";
            faceCtx.beginPath();
            faceCtx.arc(256, 250, 24, 0.1 * Math.PI, 0.9 * Math.PI, false);
            faceCtx.stroke();
          }

          faceTexture.needsUpdate = true;
        };

        // 9. Resize Observer
        const resizeObserver = new ResizeObserver(() => {
          if (!container || !renderer || !camera) return;
          const newW = container.clientWidth || 900;
          const newH = container.clientHeight || 700;
          camera.aspect = newW / newH;
          camera.updateProjectionMatrix();
          renderer.setSize(newW, newH);
        });
        resizeObserver.observe(container);

        // 10. Animation Loop
        const clock = new THREE.Clock();
        let headRotY = 0;
        let headRotX = 0;

        const animate = () => {
          animationFrameId = requestAnimationFrame(animate);
          const delta = clock.getDelta();
          const time = clock.getElapsedTime();

          if (!prefersReducedMotion) {
            // Draw animated robot face
            drawRobotFace(time);

            // Periodic looking at coffee cup logic
            // Every 8 seconds, Byte turns and looks down at the coffee for 2.5 seconds
            const cycle = time % 8;
            let desiredHeadY = targetLookX;
            let desiredHeadX = targetLookX;

            if (celebrationRef.current) {
              // Bouncy celebration wiggle!
              desiredHeadY = Math.sin(time * 8) * 0.25;
              desiredHeadX = -0.1 + Math.sin(time * 12) * 0.15;
              robotGroup.position.y = 1.05 + Math.abs(Math.sin(time * 6)) * 0.25;
              confettiMat.opacity = Math.min(1, confettiMat.opacity + delta * 2);
            } else if (isHoveredOnCoffee) {
              // Intently stare right at the coffee cup!
              desiredHeadY = 0.42; // Turn right towards coffee
              desiredHeadX = 0.22; // Tilt down towards coffee
              robotGroup.position.y = 1.05 + Math.sin(time * 4) * 0.04;
              coffeeGroup.position.y = 1.05 + Math.sin(time * 6) * 0.05;
              coffeeGroup.rotation.y = Math.sin(time * 3) * 0.1;
            } else if (cycle > 5.5) {
              // Glance at coffee cup
              desiredHeadY = 0.38;
              desiredHeadX = 0.18;
              robotGroup.position.y = 1.05;
            } else {
              // Normal mouse tracking + gentle idle sway
              desiredHeadY = targetLookX + Math.sin(time * 1.5) * 0.05;
              desiredHeadX = targetLookY + Math.cos(time * 1.8) * 0.03;
              robotGroup.position.y = 1.05 + Math.sin(time * 2) * 0.02;
              coffeeGroup.position.y = 1.05;
            }

            // Smooth head damping (slerp/lerp)
            headRotY += (desiredHeadY - headRotY) * 0.08;
            headRotX += (desiredHeadX - headRotX) * 0.08;
            headGroup.rotation.y = headRotY;
            headGroup.rotation.x = headRotX;

            // Server fan spinning
            fan.rotation.x += delta * 15;
            const blink = Math.sin(time * 4) > 0;
            ledGreen.material.color.setHex(blink ? 0x10b981 : 0x064e3b);
            ledBlue.material.color.setHex(!blink ? 0x38bdf8 : 0x0c4a6e);

            // Coffee steam particles
            const sAttr = steamGeom.attributes.position;
            for (let i = 0; i < steamCount; i++) {
              let y = sAttr.getY(i) + delta * 0.35;
              let x = sAttr.getX(i) + Math.sin(time * 3 + i) * 0.002;
              let z = sAttr.getZ(i) + Math.cos(time * 3 + i) * 0.002;
              if (y > 1.6) {
                y = 0.65;
                x = (Math.random() - 0.5) * 0.15;
                z = (Math.random() - 0.5) * 0.15;
              }
              sAttr.setXYZ(i, x, y, z);
            }
            sAttr.needsUpdate = true;

            // Confetti fall animation if celebrating
            if (celebrationRef.current && confettiMat.opacity > 0) {
              const cAttr = confettiGeom.attributes.position;
              for (let i = 0; i < confettiCount; i++) {
                let cy = cAttr.getY(i) - confettiVel[i].vy;
                if (cy < 0.9) cy = 4.5;
                cAttr.setY(i, cy);
              }
              cAttr.needsUpdate = true;
            }
          }

          renderer.render(scene, camera);
        };

        animate();

        return () => {
          isMounted = false;
          cancelAnimationFrame(animationFrameId);
          resizeObserver.disconnect();
          window.removeEventListener("mousemove", onPointerMove);
          container.removeEventListener("mousedown", onPointerDown);
          container.removeEventListener("touchstart", onPointerDown);

          if (renderer) renderer.dispose();
          if (scene) {
            scene.traverse((obj) => {
              if (obj.geometry) obj.geometry.dispose();
              if (obj.material) {
                if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
                else obj.material.dispose();
              }
            });
          }
        };
      })
      .catch((err) => {
        console.warn("Three.js setup:", err);
        setWebglSupported(false);
      });

    return () => {
      isMounted = false;
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [prefersReducedMotion, onCoffeeClick]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-[580px] sm:h-[660px] md:h-[720px] lg:h-[780px] flex items-center justify-center select-none overflow-hidden touch-none ${className}`}
    >
      {/* Floating Dynamic Speech Bubble from the Robot */}
      <div className="absolute top-10 sm:top-14 left-1/2 -translate-x-1/2 z-20 pointer-events-none transition-all duration-300">
        <div className="relative bg-white dark:bg-slate-900 border-2 border-slate-900 dark:border-white px-5 sm:px-7 py-3 rounded-full shadow-[4px_4px_0_#0F172A] dark:shadow-[4px_4px_0_#FFFFFF] flex items-center gap-2.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
          <p className="font-bold text-sm sm:text-base text-slate-950 dark:text-white whitespace-nowrap">
            {speechText}
          </p>
          {/* Comic speech triangle pointer */}
          <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-4 h-4 bg-white dark:bg-slate-900 border-b-2 border-r-2 border-slate-900 dark:border-white rotate-45" />
        </div>
      </div>

      {/* Interactive Coffee Hover Callout */}
      <div
        className={`absolute bottom-8 sm:bottom-12 right-6 sm:right-16 z-20 transition-all duration-300 ${
          isHoveringCoffee ? "opacity-100 scale-105" : "opacity-90"
        }`}
      >
        <button
          type="button"
          onClick={onCoffeeClick}
          className="group flex items-center gap-3 bg-gradient-to-r from-amber-500 to-rose-500 hover:from-amber-600 hover:to-rose-600 text-white font-black text-sm sm:text-base px-6 py-3.5 rounded-2xl shadow-xl hover:shadow-2xl border-t border-white/40 cursor-pointer active:scale-95 transition-all"
        >
          <span className="text-2xl group-hover:scale-125 transition-transform animate-bounce">
            ☕
          </span>
          <div className="text-left">
            <span className="block text-xs uppercase tracking-wider text-amber-200">
              Interactive Object
            </span>
            <span>Buy Byte a Hot Chiya</span>
          </div>
        </button>
      </div>

      {webglSupported ? (
        <canvas
          ref={canvasRef}
          className={`w-full h-full cursor-grab ${
            isHoveringCoffee ? "cursor-pointer" : ""
          }`}
          aria-label="3D Computer Robot Workstation with interactive coffee cup"
        />
      ) : (
        <div className="text-center p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
          <div className="text-6xl mb-2">🤖☕</div>
          <h3 className="font-black text-lg">Byte's Workspace</h3>
          <p className="text-xs text-slate-500">Buy Byte a coffee to keep BBA Easy Notes running!</p>
        </div>
      )}
    </div>
  );
}
