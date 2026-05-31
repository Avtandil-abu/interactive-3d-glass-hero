import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { MeshDistortMaterial, Sphere, Environment, Stars } from "@react-three/drei";

const mouse = { x: 0, y: 0 };
const isMobile = window.innerWidth < 768;

let animating = false;
let currentScale = 0;
let animFrame = null;

function startRipple() {
  animating = true;
  const disp = document.getElementById("displacement");
  let time = 0;

  function animate() {
    if (!animating) {
      currentScale *= 0.92;
      disp.setAttribute("scale", currentScale);
      if (currentScale > 0.1) {
        animFrame = requestAnimationFrame(animate);
      } else {
        currentScale = 0;
        disp.setAttribute("scale", 0);
      }
      return;
    }
    time += 0.02;
    currentScale = 12 + Math.sin(time * 2) * 5 + Math.sin(time * 5) * 3;
    disp.setAttribute("scale", currentScale);
    animFrame = requestAnimationFrame(animate);
  }

  cancelAnimationFrame(animFrame);
  animate();
}

function stopRipple() {
  animating = false;
}

function GlassSphere() {
  const mesh = useRef();
  const innerMesh = useRef();
  const phase = useRef("idle");
  const timer = useRef(0);

  window.onclick = () => {
    if (phase.current === "idle") {
      phase.current = "explode";
      timer.current = 0;
    }
  };

  useFrame((state, delta) => {
    const time = state.clock.elapsedTime;

    mesh.current.rotation.x = time * 0.15;
    mesh.current.rotation.y = time * 0.2;

    const targetX = isMobile ? 0 : mouse.x * 0.4;
    const targetY = isMobile ? 0 : mouse.y * 0.4;
    mesh.current.position.x += (targetX - mesh.current.position.x) * 0.05;
    mesh.current.position.y += (targetY - mesh.current.position.y) * 0.05;

    innerMesh.current.position.x = mesh.current.position.x;
    innerMesh.current.position.y = mesh.current.position.y;
    innerMesh.current.rotation.z = -time * 0.3;

    const distance = Math.sqrt(
      (mouse.x - mesh.current.position.x * 0.3) ** 2 +
      (mouse.y - mesh.current.position.y * 0.3) ** 2
    );
    const proximity = Math.max(0, 1 - distance);
    const targetDistort = 0.2 + proximity * 0.4;

    timer.current += delta;

    if (phase.current === "explode") {
      const s = mesh.current.scale.x + (2.2 - mesh.current.scale.x) * 0.2;
      mesh.current.scale.set(s, s, s);
      innerMesh.current.scale.set(s * 0.6, s * 0.6, s * 0.6);
      mesh.current.material.distort += (1.2 - mesh.current.material.distort) * 0.2;
      if (timer.current > 0.4) {
        phase.current = "contract";
        timer.current = 0;
      }
    } else if (phase.current === "contract") {
      const s = mesh.current.scale.x + (0.3 - mesh.current.scale.x) * 0.15;
      mesh.current.scale.set(s, s, s);
      innerMesh.current.scale.set(s * 0.6, s * 0.6, s * 0.6);
      mesh.current.material.distort += (0.1 - mesh.current.material.distort) * 0.15;
      if (timer.current > 0.5) {
        phase.current = "idle";
      }
    } else {
      const s = mesh.current.scale.x + (1.0 - mesh.current.scale.x) * 0.08;
      mesh.current.scale.set(s, s, s);
      innerMesh.current.scale.set(s * 0.5, s * 0.5, s * 0.5);
      mesh.current.material.distort += (targetDistort - mesh.current.material.distort) * 0.05;
    }
  });

  return (
    <>

      <Sphere ref={mesh} position={[0, 0, 1]} args={[isMobile ? 1.1 : 1.4, 64, 64]} castShadow>
        <MeshDistortMaterial
          color="#ffffff"
          transmission={1.5}
          roughness={0.1}
          metalness={0.3}
          clearcoat={1.0}
          clearcoatRoughness={0.05}
          ior={1.8}
          thickness={3.5}
          distort={0.5}
          speed={1.5}
        />
      </Sphere>


      <Sphere ref={innerMesh} position={[0, 0, 0]} args={[isMobile ? 0.5 : 0.7, 32, 32]}>

        <meshBasicMaterial
          color="#ac13cb"
          wireframe={true}
        />
      </Sphere>
    </>
  );
}
function ParallaxStars() {
  const starsRef = useRef();

  useFrame(() => {
    if (!starsRef.current) return;
    starsRef.current.rotation.x += (mouse.y * 0.05 - starsRef.current.rotation.x) * 0.05;
    starsRef.current.rotation.y += (mouse.x * 0.05 - starsRef.current.rotation.y) * 0.05;
  });

  return (
    <Stars
      ref={starsRef}
      radius={100}
      depth={50}
      count={900}
      factor={6}
      saturation={0}
      fade
      speed={0.8}
    />
  );
}

export default function App() {
  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",

        background: "radial-gradient(circle at 20% 20%, rgba(160, 68, 255, 0.25) 0%, rgba(0,0,0,0) 30%), radial-gradient(circle at 80% 80%, rgba(255, 68, 153, 0.18) 0%, rgba(0,0,0,0) 30%), #050508",
        position: "relative",
        overflow: "hidden",
        fontFamily: "sans-serif"
      }}
      onMouseMove={(e) => {
        mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
        mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
      }}
      onMouseLeave={() => {
        mouse.x = 0;
        mouse.y = 0;
      }}
      onTouchStart={(e) => {
        const touch = e.touches[0];
        mouse.x = (touch.clientX / window.innerWidth - 0.5) * 2;
        mouse.y = (touch.clientY / window.innerHeight - 0.5) * 2;
      }}
      onTouchMove={(e) => {
        const touch = e.touches[0];
        mouse.x = (touch.clientX / window.innerWidth - 0.5) * 2;
        mouse.y = (touch.clientY / window.innerHeight - 0.5) * 2;
      }}
      onTouchEnd={() => {
        mouse.x = 0;
        mouse.y = 0;
      }}
    >
      <style>{`
        .hero-title {
          font-size: 3.5rem;
          font-weight: 800;
          margin: 0 0 10px 0;
          letter-spacing: -1px;
          text-transform: uppercase;
          filter: url(#liquid);
          pointer-events: auto;
          cursor: default;
          width: 100%;
        }
        .hero-desc {
          font-size: 1.2rem;
          color: #f4f4fb;
          font-weight: 500;
          max-width: 500px;
          margin: 0 0 30px 0;
          line-height: 1.5;
          pointer-events: none;
          width: 100%;
          text-shadow: 0 2px 10px rgba(0, 0, 0, 0.8);
        }

        @media (max-width: 768px) {
          .hero-title {
            font-size: 2.2rem !important;
            padding: 0 !important;
          }
          .hero-desc {
            font-size: 0.95rem !important;
            max-width: 100% !important;
          }
        }
      `}</style>

      <svg style={{ position: "absolute", width: 0, height: 0 }}>
        <defs>
          <filter id="liquid">
            <feTurbulence type="turbulence" baseFrequency="0.008" numOctaves="6" result="noise" />
            <feDisplacementMap id="displacement" in="SourceGraphic" in2="noise" scale="0" />
          </filter>
        </defs>
      </svg>

      <Canvas camera={{ position: [0, 0, 4], fov: 75 }} style={{ position: "absolute", top: 0, left: 0, zIndex: 1 }} gl={{ preserveDrawingBuffer: true }}>
        <ambientLight intensity={0.2} />


        <pointLight position={[20, 20, 10]} intensity={2.5} color="#ffffff" />


        <pointLight position={[-6, 3, 2]} intensity={4.5} color="#a044ff" />


        <pointLight position={[6, -3, 4]} intensity={5.0} color="#00d2ff" />


        <pointLight position={[0, 5, -5]} intensity={3.5} color="#ff007f" />

        <ParallaxStars />
        <GlassSphere />
      </Canvas>

      <div style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        zIndex: 2,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        pointerEvents: "none",
        color: "#ffffff",
        textAlign: "center",
        boxSizing: "border-box",
        padding: isMobile ? "0 30px 80px 30px" : "0 20px",
      }}>
        <h1 className="hero-title" onMouseEnter={startRipple} onMouseLeave={stopRipple}>
          Crystal Clarity
        </h1>

        <p className="hero-desc">
          Experience premium frosted glass aesthetic built completely with code and optimized for speed.
        </p>

        <button
          style={{
            pointerEvents: "auto",
            padding: "18px 28px",
            fontSize: "1rem",
            fontWeight: "600",
            background: "transparent",
            color: "#ffffff",
            border: "1px solid rgba(255,255,255,0.3)",
            borderRadius: "30px",
            cursor: "pointer",
            transition: "all 0.4s ease",
            backdropFilter: "blur(10px)",
            letterSpacing: "1px"
          }}
          onMouseEnter={(e) => {
            e.target.style.background = "rgba(255,255,255,0.1)";
            e.target.style.borderColor = "rgba(255,255,255,0.8)";
            e.target.style.letterSpacing = "2px";
          }}
          onMouseLeave={(e) => {
            e.target.style.background = "transparent";
            e.target.style.borderColor = "rgba(255,255,255,0.3)";
            e.target.style.letterSpacing = "1px";
          }}
        >
          View Collection
        </button>
      </div>
    </div>
  );
}