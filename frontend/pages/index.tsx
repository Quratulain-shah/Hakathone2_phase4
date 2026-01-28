
import { FC, useEffect, useState, useRef } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useAuth } from "@/contexts/AuthContext";

const Home: FC = () => {
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const scrollTriggerRef = useRef<any>(null);
  const [terminalText, setTerminalText] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    if (!loading && isAuthenticated) {
      router.push("/dashboard");
    }
  }, [isAuthenticated, loading, router]);

  // Terminal typing effect - Client side only
  useEffect(() => {
    if (!isClient) return;

    const text = "> Initializing TaskFlow AI System...";
    let i = 0;

    const typeWriter = () => {
      if (i < text.length) {
        setTerminalText((prev) => prev + text.charAt(i));
        i++;
        setTimeout(typeWriter, 50);
      } else {
        setIsTyping(false);
      }
    };

    setIsTyping(true);
    typeWriter();
  }, [isClient]);

  useEffect(() => {
    if (!isClient) return;

    const initAnimations = async () => {
      const gsapModule = await import("gsap");
      const ScrollTriggerModule = await import("gsap/ScrollTrigger");
      const SplittingModule = await import("splitting");

      const gsap = gsapModule.default;
      const ScrollTrigger = ScrollTriggerModule.default;
      const Splitting = SplittingModule.default;

      // Store ScrollTrigger in ref for cleanup
      scrollTriggerRef.current = ScrollTrigger;

      gsap.registerPlugin(ScrollTrigger);
      Splitting({ by: "chars" });

      // Title Animation with Robotics Style
      const titleChars = document.querySelectorAll(".robotics-title .char");
      if (titleChars.length > 0) {
        gsap.from(titleChars, {
          duration: 1.5,
          opacity: 0,
          y: 100,
          scale: 0.8,
          stagger: 0.05,
          ease: "back.out(1.7)",
          delay: 0.5,
        });
      }

      // Moving Marquee Animation
      const marqueeContent = document.querySelector(".marquee-content");
      if (marqueeContent) {
        const contentWidth = marqueeContent.scrollWidth;
        gsap.to(marqueeContent, {
          x: `-${contentWidth / 2}px`,
          duration: 40,
          repeat: -1,
          ease: "linear",
          modifiers: {
            x: gsap.utils.unitize(
              gsap.utils.wrap(-contentWidth / 2, contentWidth / 2)
            ),
          },
        });
      }

      // Digital Scan Line Effect
      const scanLine = document.querySelector(".scan-line");
      if (scanLine) {
        gsap.to(scanLine, {
          y: "100vh",
          duration: 2,
          repeat: -1,
          ease: "none",
          delay: 1,
        });
      }

      // Feature Cards Animation
      const featureCards = document.querySelectorAll(".tech-card");
      featureCards.forEach((card, i) => {
        gsap.from(card, {
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
          opacity: 0,
          y: 80,
          duration: 0.8,
          delay: i * 0.1,
          ease: "power3.out",
        });
      });

      // Counter Animation
      const counters = document.querySelectorAll(".digital-counter");
      counters.forEach((counter) => {
        ScrollTrigger.create({
          trigger: counter,
          start: "top 80%",
          onEnter: () => {
            const target = parseInt(counter.getAttribute("data-count") || "0");
            let count = 0;
            const increment = target / 40;

            const updateCounter = () => {
              count += increment;
              if (count < target) {
                counter.textContent = Math.floor(count).toString();
                requestAnimationFrame(updateCounter);
              } else {
                counter.textContent = target.toString();
              }
            };
            updateCounter();
          },
          once: true,
        });
      });

      // Glitch Effect on Hover
      const glitchElements = document.querySelectorAll(".glitch-effect");
      glitchElements.forEach((element) => {
        element.addEventListener("mouseenter", () => {
          gsap.to(element, {
            x: () => Math.random() * 10 - 5,
            y: () => Math.random() * 10 - 5,
            duration: 0.1,
            repeat: 5,
            yoyo: true,
            ease: "power1.inOut",
          });
        });
      });

      // Radar Scan Animation
      const radar = document.querySelector(".radar-scan");
      if (radar) {
        gsap.to(radar, {
          rotation: 360,
          duration: 4,
          repeat: -1,
          ease: "linear",
        });
      }
    };

    initAnimations();

    return () => {
      if (typeof window !== "undefined" && scrollTriggerRef.current) {
        scrollTriggerRef.current
          .getAll()
          .forEach((trigger: { kill: () => any }) => trigger.kill());
      }
    };
  }, [isClient]);

  // Client-side only components
  const TerminalCursor = () => {
    if (!isClient) return null;

    return (
      <span
        className="terminal-cursor"
        style={{
          display: "inline-block",
          width: "8px",
          height: "18px",
          background: "var(--accent-primary)",
          marginLeft: "2px",
          verticalAlign: "middle",
          animation: isTyping ? "none" : "blink 1s infinite",
        }}
      />
    );
  };

  const BinaryBackground = () => {
    if (!isClient) return null;

    return (
      <div className="binary-bg">
        {[...Array(50)].map((_, i) => (
          <div
            key={i}
            className="binary-code"
            style={{
              position: "absolute",
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              fontSize: `${Math.random() * 10 + 10}px`,
              color: "var(--accent-primary)",
              fontFamily: "'Share Tech Mono', monospace",
              userSelect: "none",
              opacity: 0.1,
            }}
          >
            {Math.random() > 0.5 ? "1" : "0"}
          </div>
        ))}
      </div>
    );
  };

  return (
    <>
      <Head>
        <title>TaskFlow AI | Robotic Task Management System</title>
        <meta
          name="description"
          content="Advanced AI-powered task management with robotic precision"
        />
        <link rel="icon" href="/favicon.ico" />

        {/* Robotics Fonts */}
        <link
          href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Rajdhani:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Share+Tech+Mono&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Exo+2:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </Head>

      <style jsx global>{`
        :root {
          /* Base Colors */
          --bg-primary: #000000;
          --bg-secondary: #080808;
          --bg-tertiary: #101010;

          /* Text Colors with slight glow */
          --text-primary: #ffffff;
          --text-secondary: #f0f0f0;
          --text-tertiary: #aaaaaa;

          /* Gray Accents with luminous quality */
          --accent-primary: #e8e8e8;
          --accent-secondary: #c0c0c0;
          --accent-tertiary: #888888;

          /* Borders with inner glow */
          --border-color: #2d2d2d;
          --border-glow: 0 0 0 1px rgba(255, 255, 255, 0.05);

          /* Cards with glow edges */
          --card-bg: rgba(20, 20, 20, 0.75);
          --card-glow: 0 8px 32px rgba(0, 0, 0, 0.5),
            inset 0 1px 0 rgba(255, 255, 255, 0.05);

          /* Glow Effects Library */
          --glow-sm: 0 0 10px rgba(255, 255, 255, 0.05);
          --glow-md: 0 0 20px rgba(255, 255, 255, 0.08),
            0 0 40px rgba(255, 255, 255, 0.04);
          --glow-lg: 0 0 30px rgba(255, 255, 255, 0.1),
            0 0 60px rgba(255, 255, 255, 0.05);

          /* Interactive Glows */
          --glow-hover: 0 0 25px rgba(255, 255, 255, 0.12);
          --glow-active: 0 0 15px rgba(255, 255, 255, 0.2),
            inset 0 0 10px rgba(255, 255, 255, 0.05);

          /* Special Effects */
          --neon-border: 0 0 1px rgba(255, 255, 255, 0.1),
            0 0 2px rgba(255, 255, 255, 0.08), 0 0 4px rgba(255, 255, 255, 0.06);

          /* Text Effects */
          --text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
          --text-glow: 0 0 8px rgba(255, 255, 255, 0.3),
            0 0 16px rgba(255, 255, 255, 0.1);
        }
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          background: var(--bg-primary);
          color: var(--text-primary);
          font-family: "Exo 2", "Rajdhani", sans-serif;
          overflow-x: hidden;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }

        @keyframes blink {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0;
          }
        }

        /* Scan Line Effect */
        .scan-line {
          position: fixed;
          top: 0;
          left: 0;
          width: 100%;
          height: 2px;
          background: linear-gradient(
            to right,
            transparent,
            var(--accent-primary),
            transparent
          );
          box-shadow: 0 0 10px var(--accent-primary);
          z-index: 9999;
          pointer-events: none;
          opacity: 0.7;
        }

        /* Robotics Navigation */
        .robotics-nav {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          padding: 1.5rem 4rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: rgba(10, 10, 10, 0.95);
          backdrop-filter: blur(10px);
          z-index: 1000;
          border-bottom: 1px solid var(--border-color);
        }

        .nav-grid {
          display: grid;
          grid-template-columns: auto 1fr auto;
          align-items: center;
          width: 100%;
          max-width: 1400px;
          margin: 0 auto;
          gap: 3rem;
        }

        .nav-logo {
          font-family: "Orbitron", sans-serif;
          font-size: 1.8rem;
          font-weight: 700;
          color: var(--accent-primary);
          text-transform: uppercase;
          letter-spacing: 2px;
          position: relative;
        }

        .nav-logo::after {
          content: "AI";
          position: absolute;
          top: -8px;
          right: -30px;
          font-size: 0.8rem;
          color: var(--accent-tertiary);
          font-family: "Share Tech Mono", monospace;
        }

        .nav-links {
          display: flex;
          justify-content: center;
          gap: 2.5rem;
          align-items: center;
        }

        .nav-link {
          font-family: "Rajdhani", sans-serif;
          font-size: 1rem;
          font-weight: 500;
          color: var(--text-secondary);
          text-decoration: none;
          text-transform: uppercase;
          letter-spacing: 1px;
          position: relative;
          padding: 0.5rem 0;
          transition: all 0.3s ease;
        }

        .nav-link::before {
          content: ">";
          position: absolute;
          left: -20px;
          opacity: 0;
          color: var(--accent-primary);
          transition: all 0.3s ease;
        }

        .nav-link:hover {
          color: var(--accent-primary);
        }

        .nav-link:hover::before {
          opacity: 1;
          left: -15px;
        }

        /* Robotics Buttons */
        .tech-btn {
          padding: 0.75rem 2rem;
          border-radius: 0;
          font-family: "Orbitron", sans-serif;
          font-weight: 600;
          font-size: 0.9rem;
          cursor: pointer;
          transition: all 0.3s ease;
          border: none;
          outline: none;
          text-transform: uppercase;
          letter-spacing: 1px;
          position: relative;
          overflow: hidden;
          background: transparent;
        }

        .tech-btn::before {
          content: "";
          position: absolute;
          top: 0;
          left: -100%;
          width: 100%;
          height: 100%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(0, 255, 157, 0.1),
            transparent
          );
          transition: left 0.6s ease;
        }

        .tech-btn:hover::before {
          left: 100%;
        }

        .btn-outline-tech {
          color: var(--text-primary);
          border: 1px solid var(--border-color);
          background: rgba(0, 0, 0, 0.3);
        }

        .btn-outline-tech:hover {
          border-color: var(--accent-primary);
          box-shadow: 0 0 15px var(--glow-color);
          transform: translateY(-2px);
        }

        .btn-primary-tech {
          background: var(--accent-primary);
          color: var(--bg-primary);
          border: 1px solid var(--accent-primary);
          box-shadow: 0 0 20px var(--glow-color);
        }

        .btn-primary-tech:hover {
          background: transparent;
          color: var(--accent-primary);
          box-shadow: 0 0 30px var(--glow-color);
          transform: translateY(-2px);
        }

        /* Hero Section with Robotics Theme */
        .robotics-hero {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 8rem 4rem 4rem;
          position: relative;
          overflow: hidden;
        }

        .hero-terminal {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 90%;
          max-width: 800px;
          background: rgba(10, 10, 10, 0.9);
          border: 1px solid var(--border-color);
          padding: 2rem;
          font-family: "Share Tech Mono", monospace;
          z-index: 1;
        }

        .terminal-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.5rem;
          color: var(--accent-secondary);
          margin-top: 1.9rem;
        }

        .terminal-dots {
          display: flex;
          gap: 0.5rem;
        }

        .terminal-dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
        }

        .dot-red {
          background: #ff5f56;
        }
        .dot-yellow {
          background: #ffbd2e;
        }
        .dot-green {
          background: #27ca3f;
        }

        .terminal-content {
          color: var(--text-secondary);
          line-height: 1.8;
          font-size: 1rem;
          min-height: 100px;
        }

        .hero-content {
          text-align: center;
          max-width: 1000px;
          position: relative;
          z-index: 2;
        }

        .robotics-title {
          font-family: "Orbitron", sans-serif;
          font-size: 5rem;
          font-weight: 800;
          line-height: 1;
          margin-bottom: 11rem;
          text-transform: uppercase;
          letter-spacing: 3px;
          color: var(--text-primary);
          position: relative;
        }

        .title-accent {
          color: var(--accent-primary);
          text-shadow: 0 0 10px var(--glow-color);
        }

        .hero-subtitle {
          font-family: "Exo 2", sans-serif;
          font-size: 1.2rem;
          color: var(--text-secondary);
          line-height: 1.6;
          max-width: 600px;
          margin: 0 auto 3rem;
          font-weight: 300;
          letter-spacing: 1px;
        }

        /* Moving Marquee - Robotics Style */
        .robotics-marquee {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          background: rgba(17, 17, 17, 0.95);
          overflow: hidden;
          padding: 1.5rem 0;
          border-top: 1px solid var(--border-color);
          border-bottom: 1px solid var(--border-color);
        }

        .marquee-content {
          display: flex;
          white-space: nowrap;
        }

        .marquee-text {
          font-family: "Share Tech Mono", monospace;
          font-size: 1.2rem;
          color: var(--accent-primary);
          padding-right: 4rem;
          position: relative;
          letter-spacing: 2px;
          text-transform: uppercase;
        }

        .marquee-pulse {
          position: absolute;
          right: 1rem;
          top: 50%;
          transform: translateY(-50%);
          width: 8px;
          height: 8px;
          background: var(--accent-primary);
          border-radius: 50%;
          animation: pulse 1s infinite;
        }

        @keyframes pulse {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0.3;
          }
        }

        /* Sections */
        .section-container {
          max-width: 1400px;
          margin: 0 auto;
          padding: 6rem 4rem;
          position: relative;
        }

        .section-title {
          font-family: "Orbitron", sans-serif;
          font-size: 3.5rem;
          font-weight: 700;
          text-align: center;
          margin-bottom: 1rem;
          color: var(--text-primary);
          text-transform: uppercase;
          letter-spacing: 2px;
          position: relative;
        }

        .section-subtitle {
          text-align: center;
          color: var(--text-secondary);
          font-family: "Exo 2", sans-serif;
          font-size: 1.1rem;
          max-width: 600px;
          margin: 0 auto 4rem;
          line-height: 1.6;
          font-weight: 300;
          letter-spacing: 1px;
        }

        /* Tech Cards Grid */
        .tech-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
          gap: 2rem;
          margin-bottom: 4rem;
        }

        .tech-card {
          background: var(--card-bg);
          border: 1px solid var(--border-color);
          border-radius: 0;
          padding: 2.5rem;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }

        .tech-card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 1px;
          background: var(--accent-primary);
          transform: scaleX(0);
          transition: transform 0.3s ease;
        }

        .tech-card:hover {
          border-color: var(--accent-primary);
          box-shadow: 0 0 30px rgba(0, 255, 157, 0.1);
          transform: translateY(-5px);
        }

        .tech-card:hover::before {
          transform: scaleX(1);
        }

        .tech-icon {
          width: 60px;
          height: 60px;
          border-radius: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 1.5rem;
          font-size: 1.8rem;
          background: rgba(0, 255, 157, 0.1);
          border: 1px solid var(--accent-primary);
          color: var(--accent-primary);
        }

        .tech-title {
          font-family: "Orbitron", sans-serif;
          font-size: 1.5rem;
          font-weight: 600;
          margin-bottom: 1rem;
          color: var(--text-primary);
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .tech-desc {
          font-family: "Exo 2", sans-serif;
          color: var(--text-secondary);
          line-height: 1.6;
          font-size: 1rem;
          font-weight: 300;
        }

        /* Digital Counters */
        .digital-counters {
          background: rgba(17, 17, 17, 0.8);
          border: 1px solid var(--border-color);
          padding: 4rem;
          margin: 4rem 0;
          position: relative;
          overflow: hidden;
        }

        .counter-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 3rem;
          text-align: center;
        }

        .digital-counter {
          font-family: "Orbitron", sans-serif;
          font-size: 4rem;
          font-weight: 700;
          color: var(--accent-primary);
          margin-bottom: 0.5rem;
          text-shadow: 0 0 10px var(--glow-color);
        }

        .counter-label {
          font-family: "Rajdhani", sans-serif;
          font-size: 0.9rem;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 2px;
          font-weight: 500;
        }

        /* Chatbot Terminal */
        .chatbot-terminal {
          background: rgba(10, 10, 10, 0.9);
          border: 1px solid var(--border-color);
          padding: 3rem;
          margin: 4rem 0;
          position: relative;
        }

        .terminal-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 4rem;
          align-items: center;
        }

        .chat-interface {
          background: rgba(20, 20, 20, 0.8);
          border: 1px solid var(--border-color);
          padding: 2rem;
          height: 400px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .chat-messages {
          flex: 1;
          overflow-y: auto;
          margin-bottom: 1rem;
        }

        .chat-message {
          margin-bottom: 1rem;
          padding: 0.75rem 1rem;
          background: rgba(0, 255, 157, 0.1);
          border: 1px solid rgba(0, 255, 157, 0.2);
          font-family: "Share Tech Mono", monospace;
          font-size: 0.9rem;
          color: var(--text-secondary);
        }

        .chat-input-container {
          display: flex;
          gap: 1rem;
        }

        .chat-input {
          flex: 1;
          padding: 0.75rem 1rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--border-color);
          color: var(--text-primary);
          font-family: "Share Tech Mono", monospace;
          font-size: 0.9rem;
          transition: all 0.3s ease;
        }

        .chat-input:focus {
          outline: none;
          border-color: var(--accent-primary);
          box-shadow: 0 0 10px var(--glow-color);
        }

        /* Todo Matrix */
        .todo-matrix {
          background: rgba(10, 10, 10, 0.9);
          border: 1px solid var(--border-color);
          padding: 3rem;
          margin: 4rem 0;
        }

        .matrix-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 4rem;
          align-items: center;
        }

        .matrix-preview {
          background: rgba(20, 20, 20, 0.8);
          border: 1px solid var(--border-color);
          padding: 2rem;
        }

        .matrix-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1.5rem;
          padding-bottom: 1rem;
          border-bottom: 1px solid var(--border-color);
        }

        .matrix-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .matrix-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 0.75rem;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--border-color);
          transition: all 0.3s ease;
        }

        .matrix-item:hover {
          background: rgba(0, 255, 157, 0.1);
          border-color: var(--accent-primary);
        }

        .matrix-checkbox {
          width: 18px;
          height: 18px;
          border: 1px solid var(--border-color);
          background: transparent;
          position: relative;
          cursor: pointer;
        }

        .matrix-checkbox::after {
          content: "";
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 10px;
          height: 10px;
          background: var(--accent-primary);
          opacity: 0;
          transition: opacity 0.3s ease;
        }

        .matrix-checkbox.checked::after {
          opacity: 1;
        }

        .matrix-text {
          flex: 1;
          font-family: "Share Tech Mono", monospace;
          color: var(--text-primary);
          font-size: 0.9rem;
        }

        /* Radar Section */
        .radar-section {
          text-align: center;
          padding: 6rem 4rem;
          background: rgba(10, 10, 10, 0.8);
          border: 1px solid var(--border-color);
          margin: 4rem 0;
          position: relative;
          overflow: hidden;
        }

        .radar-container {
          position: relative;
          width: 300px;
          height: 300px;
          margin: 0 auto 3rem;
          border: 2px solid var(--accent-primary);
          border-radius: 50%;
          overflow: hidden;
        }

        .radar-scan {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          background: linear-gradient(
            45deg,
            transparent 50%,
            rgba(0, 255, 157, 0.1)
          );
          transform-origin: center;
        }

        .radar-dot {
          position: absolute;
          width: 8px;
          height: 8px;
          background: var(--accent-primary);
          border-radius: 50%;
          box-shadow: 0 0 10px var(--accent-primary);
        }

        .radar-title {
          font-family: "Orbitron", sans-serif;
          font-size: 3rem;
          font-weight: 700;
          margin-bottom: 1rem;
          color: var(--text-primary);
          text-transform: uppercase;
          letter-spacing: 2px;
        }

        .radar-subtitle {
          color: var(--text-secondary);
          font-family: "Exo 2", sans-serif;
          font-size: 1.2rem;
          max-width: 600px;
          margin: 0 auto 3rem;
          line-height: 1.6;
        }

        /* Robotics Footer */
        .robotics-footer {
          padding: 6rem 4rem 2rem;
          background: var(--bg-secondary);
          border-top: 1px solid var(--border-color);
          position: relative;
          overflow: hidden;
        }

        .footer-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 3rem;
          max-width: 1400px;
          margin: 0 auto 4rem;
        }

        .footer-column h3 {
          font-family: "Orbitron", sans-serif;
          font-size: 1.2rem;
          font-weight: 600;
          margin-bottom: 1.5rem;
          color: var(--accent-primary);
          text-transform: uppercase;
          letter-spacing: 2px;
        }

        .footer-links {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .footer-link {
          font-family: "Rajdhani", sans-serif;
          color: var(--text-secondary);
          text-decoration: none;
          font-size: 0.9rem;
          transition: all 0.3s ease;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .footer-link:hover {
          color: var(--accent-primary);
          transform: translateX(5px);
        }

        .footer-bottom {
          text-align: center;
          padding-top: 3rem;
          border-top: 1px solid var(--border-color);
        }

        .footer-text {
          font-family: "Orbitron", sans-serif;
          font-size: 3rem;
          font-weight: 700;
          color: var(--accent-primary);
          text-transform: uppercase;
          letter-spacing: 4px;
          margin-bottom: 2rem;
          text-shadow: 0 0 10px var(--glow-color);
        }

        .copyright {
          font-family: "Share Tech Mono", monospace;
          color: var(--text-tertiary);
          font-size: 0.8rem;
          letter-spacing: 1px;
        }

        /* Responsive Design */
        @media (max-width: 1200px) {
          .robotics-title {
            font-size: 4rem;
          }
          .section-title {
            font-size: 2.5rem;
          }
          .terminal-grid,
          .matrix-grid {
            grid-template-columns: 1fr;
            gap: 3rem;
          }
          .footer-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 768px) {
          .robotics-nav {
            padding: 1.5rem 2rem;
          }
          .robotics-title {
            font-size: 2.5rem;
            letter-spacing: 2px;
          }
          .section-title {
            font-size: 2rem;
          }
          .tech-grid {
            grid-template-columns: 1fr;
          }
          .nav-grid {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
          .nav-links {
            display: none;
          }
          .radar-title {
            font-size: 2rem;
          }
          .section-container {
            padding: 4rem 2rem;
          }
        }

        @media (max-width: 480px) {
          .robotics-hero {
            padding: 6rem 1rem 3rem;
          }
          .hero-terminal {
            padding: 1.5rem;
          }
          .digital-counter {
            font-size: 3rem;
          }
          .counter-grid {
            grid-template-columns: repeat(2, 1fr);
          }
          .footer-text {
            font-size: 2rem;
            letter-spacing: 2px;
          }
        }
      `}</style>

      {/* Scan Line Effect - Client side only */}
      {isClient && <div className="scan-line"></div>}

      {/* Binary Background - Client side only */}
      <BinaryBackground />

      {/* Robotics Navigation */}
      <nav className="robotics-nav">
        <div className="nav-grid">
          <div className="nav-logo">TASKFLOW</div>

          <div className="nav-links">
            <a href="#features" className="nav-link">
              FEATURES
            </a>
            <a href="#ai" className="nav-link">
              AI ASSISTANT
            </a>
            <a href="#todo" className="nav-link">
              TODO MATRIX
            </a>
            <a href="#radar" className="nav-link">
              ANALYTICS
            </a>
          </div>

          <div style={{ display: "flex", gap: "1rem" }}>
            <Link href="/login">
              <button className="tech-btn btn-outline-tech">LOGIN</button>
            </Link>
            <Link href="/signup">
              <button className="tech-btn btn-primary-tech">GET STARTED</button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="robotics-hero">
        <div className="hero-terminal">
          <div className="terminal-header">
            <div className="terminal-dots">
              <div className="terminal-dot dot-red"></div>
              <div className="terminal-dot dot-yellow"></div>
              <div className="terminal-dot dot-green"></div>
            </div>
            <div>SYSTEM TERMINAL</div>
          </div>
          <div className="terminal-content">
            <div>{terminalText}</div>
            <TerminalCursor />
            <br />
            <br />
            <div style={{ color: "var(--accent-secondary)" }}>
              {`> System Status: ONLINE`}
              <br />
              {`> AI Core: ACTIVE`}
              <br />
              {`> Memory Allocation: OPTIMAL`}
              <br />
              {`> User Interface: READY`}
            </div>
          </div>
        </div>

        <div className="hero-content">
          <h1 className="robotics-title">
            AI-POWERED
            <br />
            <span className="title-accent">TASK MANAGEMENT</span>
          </h1>

          <p className="hero-subtitle">
            EXPERIENCE THE FUTURE OF PRODUCTIVITY WITH ADVANCED AI ALGORITHMS,
            REAL-TIME ANALYTICS, AND MILITARY-GRADE SECURITY.
          </p>

          <div
            style={{
              display: "flex",
              gap: "1rem",
              justifyContent: "center",
              marginBottom: "3rem",
            }}
          >
            <input
              type="email"
              placeholder="ENTER YOUR EMAIL"
              style={{
                padding: "1rem 1.5rem",
                background: "rgba(255, 255, 255, 0.05)",
                border: "1px solid var(--border-color)",
                color: "var(--text-primary)",
                fontSize: "0.9rem",
                width: "300px",
                fontFamily: "'Share Tech Mono', monospace",
                textTransform: "uppercase",
                letterSpacing: "1px",
              }}
            />
            <Link href="/signup">
              <button
                className="tech-btn btn-primary-tech"
                style={{ padding: "1rem 2rem" }}
              >
                INITIATE SYSTEM
              </button>
            </Link>
          </div>
        </div>

        {/* Robotics Marquee */}
        <div className="robotics-marquee">
          <div className="marquee-content">
            <div className="marquee-text">
              EXPERIENCE THE FUTURE OF PRODUCTIVITY WITH ADVANCED AI ALGORITHMS,
              REAL-TIME ANALYTICS, AND MILITARY-GRADE SECURITY.
              <div className="marquee-pulse"></div>
            </div>
            <div className="marquee-text">
              REAL-TIME ANALYTICS • PREDICTIVE ALGORITHMS • SMART AUTOMATION •
              QUANTUM COMPUTING
              <div className="marquee-pulse"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="section-container" id="features">
        <h2 className="section-title">CORE FEATURES</h2>
        <p className="section-subtitle">
          ADVANCED TECHNOLOGIES POWERING THE MOST SOPHISTICATED TASK MANAGEMENT
          SYSTEM
        </p>

        <div className="tech-grid">
          {[
            {
              icon: "🤖",
              title: "AI PROCESSOR",
              desc: "Neural network-powered task analysis with real-time learning capabilities",
            },
            {
              icon: "⚡",
              title: "QUANTUM SPEED",
              desc: "Parallel processing of tasks with quantum-inspired algorithms",
            },
            {
              icon: "📊",
              title: "DATA MATRIX",
              desc: "Real-time analytics dashboard with predictive insights",
            },
            {
              icon: "🔗",
              title: "NETWORK SYNC",
              desc: "Military-grade encryption with quantum-resistant protocols",
            },
            {
              icon: "👥",
              title: "TEAM GRID",
              desc: "Real-time collaborative interface with role-based permissions",
            },
            {
              icon: "🎯",
              title: "TARGET SYSTEM",
              desc: "AI-powered priority algorithms with dynamic recalibration",
            },
          ].map((feature, i) => (
            <div key={i} className="tech-card">
              <div className="tech-icon">{feature.icon}</div>
              <h3 className="tech-title">{feature.title}</h3>
              <p className="tech-desc">{feature.desc}</p>
            </div>
          ))}
        </div>

        {/* Digital Counters */}
        <div className="digital-counters">
          <div className="counter-grid">
            <div className="counter-item">
              <span className="digital-counter" data-count="99">
                0
              </span>
              <div className="counter-label">Uptime</div>
            </div>
            <div className="counter-item">
              <span className="digital-counter" data-count="10">
                0
              </span>
              <div className="counter-label">Thousand Users</div>
            </div>
            <div className="counter-item">
              <span className="digital-counter" data-count="24">
                0
              </span>
              <div className="counter-label">Integrations</div>
            </div>
            <div className="counter-item">
              <span className="digital-counter" data-count="2">
                0
              </span>
              <div className="counter-label">Second Response</div>
            </div>
          </div>
        </div>
      </section>

      {/* Chatbot Terminal */}
      <section className="section-container" id="ai">
        <h2 className="section-title">AI ASSISTANT TERMINAL</h2>
        <p className="section-subtitle">
          INTERACT WITH OUR ADVANCED ARTIFICIAL INTELLIGENCE SYSTEM
        </p>

        <div className="chatbot-terminal">
          <div className="terminal-grid">
            <div className="chat-interface">
              <div className="chat-messages">
                <div className="chat-message">
                  {`> SYSTEM: Initializing AI Assistant...`}
                </div>
                <div className="chat-message">
                  {`> AI: Hello, I am TaskFlow AI. How can I assist you today?`}
                </div>
                <div className="chat-message">
                  {`> USER: Create a task for tomorrow's meeting`}
                </div>
                <div className="chat-message">
                  {`> AI: Task created: "Prepare for tomorrow's meeting"`}
                  <br />
                  {`   Priority: HIGH | Deadline: 24 hours | Status: PENDING`}
                </div>
              </div>
              <div className="chat-input-container">
                <input
                  type="text"
                  className="chat-input"
                  placeholder="TYPE YOUR COMMAND..."
                />
                <button className="tech-btn btn-primary-tech">EXECUTE</button>
              </div>
            </div>
            <div>
              <h3
                style={{
                  fontFamily: "'Orbitron', sans-serif",
                  fontSize: "2rem",
                  marginBottom: "1rem",
                  color: "var(--accent-primary)",
                }}
              >
                NEURAL NETWORK INTERFACE
              </h3>
              <p
                style={{
                  color: "var(--text-secondary)",
                  lineHeight: "1.6",
                  marginBottom: "2rem",
                }}
              >
                Our AI assistant uses advanced neural networks to understand
                natural language, predict user needs, and automate complex
                workflows with precision.
              </p>
              <ul
                style={{
                  listStyle: "none",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.75rem",
                }}
              >
                {[
                  "Natural Language Processing",
                  "Context-Aware Responses",
                  "Predictive Task Creation",
                  "Automated Workflow Generation",
                  "Real-time Learning",
                ].map((item, i) => (
                  <li
                    key={i}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.75rem",
                    }}
                  >
                    <span
                      style={{
                        color: "var(--accent-primary)",
                        fontSize: "1.2rem",
                      }}
                    >
                      {">"}
                    </span>
                    <span
                      style={{
                        color: "var(--text-primary)",
                        fontFamily: "'Share Tech Mono', monospace",
                      }}
                    >
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Radar Section */}
      <section className="radar-section" id="radar">
        <div className="radar-container">
          <div className="radar-scan"></div>
          {isClient &&
            [...Array(8)].map((_, i) => (
              <div
                key={i}
                className="radar-dot"
                style={{
                  left: `${Math.random() * 80 + 10}%`,
                  top: `${Math.random() * 80 + 10}%`,
                }}
              />
            ))}
        </div>
        <h2 className="radar-title">REAL-TIME ANALYTICS</h2>
        <p className="radar-subtitle">
          MONITOR YOUR PRODUCTIVITY WITH ADVANCED RADAR ANALYTICS AND PREDICTIVE
          INSIGHTS
        </p>
        <Link href="/signup">
          <button
            className="tech-btn btn-primary-tech"
            style={{ padding: "1rem 3rem" }}
          >
            ACCESS DASHBOARD
          </button>
        </Link>
      </section>

      {/* Robotics Footer */}
      <footer className="robotics-footer">
        <div className="section-container">
          <div className="footer-text">TASKFLOW AI</div>

          <div className="footer-grid">
            <div className="footer-column">
              <h3>SYSTEM</h3>
              <div className="footer-links">
                <a href="#features" className="footer-link">
                  FEATURES
                </a>
                <a href="#ai" className="footer-link">
                  AI ASSISTANT
                </a>
                <a href="#matrix" className="footer-link">
                  TASK MATRIX
                </a>
                <a href="#analytics" className="footer-link">
                  ANALYTICS
                </a>
              </div>
            </div>
            <div className="footer-column">
              <h3>TECHNOLOGY</h3>
              <div className="footer-links">
                <a href="#neural" className="footer-link">
                  NEURAL NETWORKS
                </a>
                <a href="#quantum" className="footer-link">
                  QUANTUM AI
                </a>
                <a href="#security" className="footer-link">
                  SECURITY
                </a>
                <a href="#api" className="footer-link">
                  API
                </a>
              </div>
            </div>
            <div className="footer-column">
              <h3>ENTERPRISE</h3>
              <div className="footer-links">
                <a href="#solutions" className="footer-link">
                  SOLUTIONS
                </a>
                <a href="#pricing" className="footer-link">
                  PRICING
                </a>
                <a href="#support" className="footer-link">
                  SUPPORT
                </a>
                <a href="#contact" className="footer-link">
                  CONTACT
                </a>
              </div>
            </div>
            <div className="footer-column">
              <h3>NETWORK</h3>
              <div className="footer-links">
                <a href="#github" className="footer-link">
                  GITHUB
                </a>
                <a href="#twitter" className="footer-link">
                  TWITTER
                </a>
                <a href="#linkedin" className="footer-link">
                  LINKEDIN
                </a>
                <a href="#discord" className="footer-link">
                  DISCORD
                </a>
              </div>
            </div>
          </div>

          <div className="footer-bottom">
            <p className="copyright">
              © 2024 TASKFLOW AI SYSTEMS. ALL RIGHTS RESERVED.
              <br />
              ADVANCED AI-POWERED PRODUCTIVITY PLATFORM.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Home;
