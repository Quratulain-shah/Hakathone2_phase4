import { FC, FormEvent, useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useAuth } from "@/contexts/AuthContext";

const SignUp: FC = () => {
  const router = useRouter();
  const { register } = useAuth();

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [isClient, setIsClient] = useState(false);
  const [hologramProgress, setHologramProgress] = useState(0);
  const [scanPosition, setScanPosition] = useState(0);
  const [particles, setParticles] = useState<
    Array<{ id: number; x: number; y: number; size: number }>
  >([]);

  useEffect(() => {
    setIsClient(true);

    // Hologram progress animation
    const progressInterval = setInterval(() => {
      setHologramProgress((prev) => (prev + 1) % 100);
    }, 100);

  

    // Generate particles
    const newParticles = Array.from({ length: 60 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
    }));
    setParticles(newParticles);

    return () => {
      clearInterval(progressInterval);
      
    };
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    setLoading(true);

    try {
      await register({ email, password });
      router.push("/dashboard");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Sign Up - TaskFlow AI</title>
        <meta name="description" content="Join the TaskFlow AI Network" />

        <link
          href="https://fonts.googleapis.com/css2?family=Orbitron:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </Head>

      <style jsx global>{`
        @keyframes float {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        @keyframes glow {
          0%,
          100% {
            opacity: 0.5;
          }
          50% {
            opacity: 1;
          }
        }

        @keyframes pulse {
          0% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.1);
          }
          100% {
            transform: scale(1);
          }
        }

        @keyframes typewriter {
          from {
            width: 0;
          }
          to {
            width: 100%;
          }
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

        @keyframes hologramFlicker {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0.8;
          }
        }

        @keyframes matrixRain {
          0% {
            transform: translateY(-100px);
          }
          100% {
            transform: translateY(100vh);
          }
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes shine {
          0% {
            transform: translateX(-100%) rotate(45deg);
          }
          100% {
            transform: translateX(200%) rotate(45deg);
          }
        }

        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }

        @keyframes hologramFloat {
          0%,
          100% {
            transform: translateY(0) rotateX(0deg);
          }
          50% {
            transform: translateY(-20px) rotateX(5deg);
          }
        }
      `}</style>

      <div
        style={{
          minHeight: "100vh",
          background:
            "linear-gradient(135deg, #000000 0%, #0a0a0a 50%, #111111 100%)",
          color: "#ffffff",
          fontFamily: "Inter, sans-serif",
          overflow: "hidden",
          position: "relative",
        }}
      >
        {/* Full Screen Background Grid */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundImage: `
            linear-gradient(rgba(255, 255, 255, 0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255, 255, 255, 0.03) 1px, transparent 1px)
          `,
            backgroundSize: "50px 50px",
            pointerEvents: "none",
          }}
        ></div>

        {/* Matrix Rain Effect */}
        {isClient &&
          [...Array(40)].map((_, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                top: "-100px",
                left: `${Math.random() * 100}%`,
                width: "1px",
                height: `${Math.random() * 100 + 50}px`,
                background:
                  "linear-gradient(to bottom, transparent, rgba(255, 255, 255, 0.3), transparent)",
                animation: `matrixRain ${
                  Math.random() * 3 + 1
                }s linear infinite`,
                animationDelay: `${Math.random() * 2}s`,
                opacity: Math.random() * 0.2 + 0.05,
                filter: "blur(1px)",
                pointerEvents: "none",
              }}
            ></div>
          ))}

        {/* Main Container */}
        <div
          style={{
            minHeight: "100vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "2rem",
            position: "relative",
            zIndex: 2,
          }}
        >
          {/* Header Section */}
          <div
            style={{
              textAlign: "center",
              marginBottom: "3rem",
              animation: "fadeInUp 1s ease-out",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "1rem",
                marginBottom: "1.5rem",
              }}
            >
              <div
                style={{
                  width: "50px",
                  height: "50px",
                  background: "linear-gradient(135deg, #b0b0b0, #808080)",
                  borderRadius: "12px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 0 30px rgba(255, 255, 255, 0.1)",
                  animation: "pulse 2s infinite",
                }}
              >
                <svg
                  style={{ width: "28px", height: "28px", color: "white" }}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                  />
                </svg>
              </div>
              <h1
                style={{
                  fontFamily: "Orbitron, sans-serif",
                  fontSize: "48px",
                  fontWeight: "800",
                  background:
                    "linear-gradient(135deg, #ffffff, #b0b0b0, #808080)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                  letterSpacing: "2px",
                }}
              >
                TASKFLOW AI
              </h1>
            </div>

            <div
              style={{
                position: "relative",
                display: "inline-block",
                marginBottom: "1rem",
              }}
            >
              <h2
                style={{
                  fontFamily: "Orbitron, sans-serif",
                  fontSize: "32px",
                  fontWeight: "600",
                  color: "#ffffff",
                  textTransform: "uppercase",
                  letterSpacing: "3px",
                  position: "relative",
                  overflow: "hidden",
                  whiteSpace: "nowrap",
                  borderRight: "2px solid #b0b0b0",
                  animation:
                    "typewriter 3s steps(20) 1s 1 normal both, blink 0.5s step-end infinite",
                }}
              >
                NETWORK REGISTRATION
              </h2>
            </div>

            <p
              style={{
                color: "#888888",
                fontSize: "18px",
                maxWidth: "600px",
                margin: "0 auto",
                lineHeight: "1.6",
              }}
            >
              Join the neural network. Register for enhanced productivity.
            </p>
          </div>

          {/* Main Content - Hologram Interface & Form */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "4rem",
              width: "100%",
              maxWidth: "1400px",
              animation: "fadeInUp 1s ease-out 0.5s both",
            }}
          >
            {/* Holographic Registration Interface */}
            <div
              style={{
                flex: "1",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                animation: "hologramFloat 6s ease-in-out infinite",
              }}
            >
              {/* Holographic Terminal */}
              <div
                style={{
                  width: "500px",
                  height: "400px",
                  position: "relative",
                  perspective: "1000px",
                }}
              >
                {/* Hologram Base */}
                <div
                  style={{
                    position: "absolute",
                    bottom: "0",
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: "400px",
                    height: "20px",
                    background:
                      "linear-gradient(90deg, #404040, #606060, #404040)",
                    borderRadius: "10px 10px 0 0",
                    boxShadow: "0 0 30px rgba(255, 255, 255, 0.1)",
                  }}
                ></div>

                {/* Hologram Projection Beam */}
                <div
                  style={{
                    position: "absolute",
                    bottom: "20px",
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: "5px",
                    height: "200px",
                    background:
                      "linear-gradient(to top, rgba(255, 255, 255, 0.3), transparent)",
                    filter: "blur(2px)",
                  }}
                ></div>

                {/* Holographic Display */}
                <div
                  style={{
                    position: "absolute",
                    top: "0",
                    left: "0",
                    right: "0",
                    height: "350px",
                    background: "rgba(30, 30, 30, 0.9)",
                    backdropFilter: "blur(10px)",
                    border: "2px solid rgba(128, 128, 128, 0.3)",
                    borderRadius: "20px",
                    boxShadow: `
                      0 0 60px rgba(79, 70, 229, 0.2),
                      0 0 100px rgba(79, 70, 229, 0.1),
                      inset 0 0 30px rgba(255, 255, 255, 0.05)
                    `,
                    overflow: "hidden",
                    animation: "hologramFlicker 2s infinite",
                  }}
                >
                 

                  {/* Hologram Content */}
                  <div
                    style={{
                      padding: "30px",
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    {/* Registration Progress */}
                    <div style={{ marginBottom: "30px" }}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          marginBottom: "10px",
                        }}
                      >
                        <span
                          style={{
                            fontFamily: "monospace",
                            color: "#4f46e5",
                            fontSize: "14px",
                          }}
                        ></span>
                        <span
                          style={{
                            fontFamily: "monospace",
                            color: "#888888",
                            fontSize: "12px",
                          }}
                        >
                          {hologramProgress}%
                        </span>
                      </div>
                      <div
                        style={{
                          height: "8px",
                          background: "rgba(255, 255, 255, 0.1)",
                          borderRadius: "4px",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            width: `${hologramProgress}%`,
                            height: "100%",
                            background:
                              "linear-gradient(90deg, #4f46e5, #8b5cf6)",
                            borderRadius: "4px",
                            transition: "width 0.3s ease",
                            boxShadow: "0 0 10px #4f46e5",
                          }}
                        ></div>
                      </div>
                    </div>

                    {/* System Messages */}
                    <div
                      style={{
                        flex: 1,
                        background: "rgba(0, 0, 0, 0.5)",
                        borderRadius: "10px",
                        padding: "20px",
                        fontFamily: "monospace",
                        fontSize: "14px",
                        lineHeight: "2",
                        overflowY: "auto",
                      }}
                    >
                      <div style={{ color: "#4f46e5" }}>
                        {`> INITIATING NEURAL NETWORK CONNECTION...`}
                      </div>
                      <div style={{ color: "#10b981" }}>
                        {`> SECURITY PROTOCOLS: ACTIVE`}
                      </div>
                      <div style={{ color: "#f59e0b" }}>
                        {`> USER DATABASE: ACCESSED`}
                      </div>
                      <div style={{ color: "#ec4899" }}>
                        {`> REGISTRATION MODULE: READY`}
                      </div>
                      <br />
                      <div style={{ color: "#ffffff" }}>
                        {`> WELCOME TO TASKFLOW AI NETWORK`}
                      </div>
                      <div style={{ color: "#ffffff" }}>
                        {`> PLEASE PROVIDE REGISTRATION CREDENTIALS`}
                      </div>
                      <div style={{ color: "#4f46e5" }}>
                        {`> ENCRYPTION: AES-256`}
                      </div>
                      <div style={{ color: "#10b981" }}>
                        {`> DATA PROTECTION: ENABLED`}
                      </div>
                      <br />
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                          color: "#f59e0b",
                        }}
                      >
                        {`> AWAITING INPUT`}
                        <div
                          style={{
                            width: "8px",
                            height: "16px",
                            background: "#f59e0b",
                            animation: "blink 0.7s infinite",
                          }}
                        ></div>
                      </div>
                    </div>

                    {/* Status Indicators */}
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginTop: "20px",
                        paddingTop: "20px",
                        borderTop: "1px solid rgba(255, 255, 255, 0.1)",
                      }}
                    >
                      <div style={{ display: "flex", gap: "15px" }}>
                        {[
                          { label: "SYS", color: "#10b981" },
                          { label: "AI", color: "#f59e0b" },
                          { label: "NET", color: "#ec4899" },
                          { label: "REG", color: "#4f46e5" },
                        ].map((item) => (
                          <div
                            key={item.label}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "5px",
                            }}
                          >
                            <div
                              style={{
                                width: "8px",
                                height: "8px",
                                background: item.color,
                                borderRadius: "50%",
                                boxShadow: `0 0 10px ${item.color}`,
                                animation: "glow 2s infinite",
                              }}
                            ></div>
                            <span
                              style={{
                                fontFamily: "monospace",
                                fontSize: "10px",
                                color: "#888888",
                              }}
                            >
                              {item.label}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div
                        style={{
                          fontFamily: "monospace",
                          fontSize: "10px",
                          color: "#606060",
                        }}
                      >
                        {`v2.4.1`}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Hologram Glow Effect */}
                <div
                  style={{
                    position: "absolute",
                    top: "0",
                    left: "0",
                    right: "0",
                    height: "350px",
                    background:
                      "radial-gradient(ellipse at center, rgba(79, 70, 229, 0.1) 0%, transparent 70%)",
                    borderRadius: "20px",
                    pointerEvents: "none",
                    filter: "blur(20px)",
                  }}
                ></div>
              </div>

              {/* Connection Nodes */}
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  gap: "40px",
                  marginTop: "30px",
                }}
              >
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    style={{
                      width: "12px",
                      height: "12px",
                      background: "radial-gradient(circle, #b0b0b0, #808080)",
                      borderRadius: "50%",
                      position: "relative",
                      animation: `glow ${i + 1}s infinite ${i * 0.2}s`,
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        width: "4px",
                        height: "4px",
                        background: "#ffffff",
                        borderRadius: "50%",
                      }}
                    ></div>
                  </div>
                ))}
              </div>

              {/* Data Flow Lines */}
              <div
                style={{
                  position: "relative",
                  width: "400px",
                  height: "2px",
                  marginTop: "20px",
                  background:
                    "linear-gradient(90deg, transparent, #b0b0b0, transparent)",
                  filter: "blur(1px)",
                }}
              >
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    style={{
                      position: "absolute",
                      left: `${i * 33 + 10}%`,
                      width: "40px",
                      height: "2px",
                      background: "#4f46e5",
                      animation: `shine 3s linear infinite ${i * 0.5}s`,
                      filter: "blur(1px)",
                    }}
                  ></div>
                ))}
              </div>
            </div>

            {/* Signup Form - Right Side */}
            <div
              style={{
                flex: "1",
                maxWidth: "900px",
                background: "rgba(25, 25, 25, 0.8)",
                backdropFilter: "blur(10px)",
                border: "2px solid rgba(128, 128, 128, 0.3)",
                borderRadius: "20px",
                padding: "2.5rem",
                boxShadow: `
                0 20px 60px rgba(0, 0, 0, 0.5),
                0 0 30px rgba(255, 255, 255, 0.08)
              `,
                position: "relative",
                overflow: "hidden",
                animation: "fadeInUp 1s ease-out 0.7s both",
              }}
            >
              {/* Form Glow Effect */}
              <div
                style={{
                  position: "absolute",
                  top: "0",
                  left: "0",
                  right: "0",
                  height: "4px",
                  background:
                    "linear-gradient(90deg, #b0b0b0, #808080, #606060)",
                  animation: "shine 3s linear infinite",
                }}
              ></div>

              {/* Form Title */}
              <div style={{ marginBottom: "2rem" }}>
                <h3
                  style={{
                    fontFamily: "Orbitron, sans-serif",
                    fontSize: "24px",
                    fontWeight: "600",
                    color: "#ffffff",
                    marginBottom: "0.5rem",
                    textTransform: "uppercase",
                    letterSpacing: "2px",
                  }}
                >
                  NEW USER REGISTRATION
                </h3>
                <p
                  style={{
                    color: "#888888",
                    fontSize: "14px",
                    lineHeight: "1.6",
                  }}
                >
                  Create your neural network account
                </p>
              </div>

              {/* Error Message */}
              {error && (
                <div
                  style={{
                    background: "rgba(128, 128, 128, 0.1)",
                    border: "1px solid rgba(128, 128, 128, 0.3)",
                    borderRadius: "10px",
                    padding: "1rem",
                    marginBottom: "1.5rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    animation: "fadeInUp 0.3s ease-out",
                  }}
                >
                  <svg
                    style={{ width: "20px", height: "20px", color: "#b0b0b0" }}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <span style={{ color: "#b0b0b0", fontSize: "14px", flex: 1 }}>
                    {error}
                  </span>
                </div>
              )}

              {/* Signup Form */}
              <form onSubmit={handleSubmit} style={{ marginBottom: "2rem" }}>
                {/* Email Field */}
                <div style={{ marginBottom: "1.5rem" }}>
                  <label
                    style={{
                      display: "block",
                      fontFamily: "Orbitron, sans-serif",
                      fontSize: "12px",
                      color: "#888888",
                      textTransform: "uppercase",
                      letterSpacing: "1px",
                      marginBottom: "0.75rem",
                    }}
                  >
                    NEURAL ID
                  </label>
                  <div style={{ position: "relative" }}>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "1.25rem 1.25rem 1.25rem 3.5rem",
                        background: "rgba(10, 10, 10, 0.8)",
                        border: "1px solid rgba(128, 128, 128, 0.3)",
                        borderRadius: "12px",
                        color: "#ffffff",
                        fontSize: "16px",
                        outline: "none",
                        transition: "all 0.3s ease",
                        fontFamily: "monospace",
                      }}
                      placeholder="user@taskflow.ai"
                      onFocus={(e) => {
                        e.target.style.borderColor = "#b0b0b0";
                        e.target.style.boxShadow =
                          "0 0 20px rgba(255, 255, 255, 0.1)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "rgba(128, 128, 128, 0.3)";
                        e.target.style.boxShadow = "none";
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        left: "1.25rem",
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: "#b0b0b0",
                      }}
                    >
                      <svg
                        style={{ width: "20px", height: "20px" }}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Password Field */}
                <div style={{ marginBottom: "1.5rem" }}>
                  <label
                    style={{
                      display: "block",
                      fontFamily: "Orbitron, sans-serif",
                      fontSize: "12px",
                      color: "#888888",
                      textTransform: "uppercase",
                      letterSpacing: "1px",
                      marginBottom: "0.75rem",
                    }}
                  >
                    ACCESS KEY
                  </label>
                  <div style={{ position: "relative" }}>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "1.25rem 1.25rem 1.25rem 3.5rem",
                        background: "rgba(10, 10, 10, 0.8)",
                        border: "1px solid rgba(128, 128, 128, 0.3)",
                        borderRadius: "12px",
                        color: "#ffffff",
                        fontSize: "16px",
                        outline: "none",
                        transition: "all 0.3s ease",
                        fontFamily: "monospace",
                      }}
                      placeholder="••••••••"
                      onFocus={(e) => {
                        e.target.style.borderColor = "#b0b0b0";
                        e.target.style.boxShadow =
                          "0 0 20px rgba(255, 255, 255, 0.1)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "rgba(128, 128, 128, 0.3)";
                        e.target.style.boxShadow = "none";
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        left: "1.25rem",
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: "#b0b0b0",
                      }}
                    >
                      <svg
                        style={{ width: "20px", height: "20px" }}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                        />
                      </svg>
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginTop: "0.5rem",
                    }}
                  >
                    <div style={{ display: "flex", gap: "4px" }}>
                      {[1, 2, 3, 4].map((i) => (
                        <div
                          key={i}
                          style={{
                            width: "20px",
                            height: "4px",
                            background:
                              password.length >= i * 2
                                ? "#b0b0b0"
                                : "rgba(128, 128, 128, 0.3)",
                            borderRadius: "2px",
                            transition: "all 0.3s ease",
                          }}
                        ></div>
                      ))}
                    </div>
                    <span
                      style={{
                        fontSize: "12px",
                        color: "#888888",
                        fontFamily: "monospace",
                      }}
                    >
                      STRENGTH
                    </span>
                  </div>
                </div>

                {/* Confirm Password Field */}
                <div style={{ marginBottom: "2rem" }}>
                  <label
                    style={{
                      display: "block",
                      fontFamily: "Orbitron, sans-serif",
                      fontSize: "12px",
                      color: "#888888",
                      textTransform: "uppercase",
                      letterSpacing: "1px",
                      marginBottom: "0.75rem",
                    }}
                  >
                    VERIFY ACCESS KEY
                  </label>
                  <div style={{ position: "relative" }}>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "1.25rem 1.25rem 1.25rem 3.5rem",
                        background: "rgba(10, 10, 10, 0.8)",
                        border: "1px solid rgba(128, 128, 128, 0.3)",
                        borderRadius: "12px",
                        color: "#ffffff",
                        fontSize: "16px",
                        outline: "none",
                        transition: "all 0.3s ease",
                        fontFamily: "monospace",
                      }}
                      placeholder="••••••••"
                      onFocus={(e) => {
                        e.target.style.borderColor = "#b0b0b0";
                        e.target.style.boxShadow =
                          "0 0 20px rgba(255, 255, 255, 0.1)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "rgba(128, 128, 128, 0.3)";
                        e.target.style.boxShadow = "none";
                      }}
                    />
                    <div
                      style={{
                        position: "absolute",
                        left: "1.25rem",
                        top: "50%",
                        transform: "translateY(-50%)",
                        color: "#b0b0b0",
                      }}
                    >
                      <svg
                        style={{ width: "20px", height: "20px" }}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                        />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Terms Checkbox */}
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "12px",
                    marginBottom: "2rem",
                  }}
                >
                  <input
                    type="checkbox"
                    id="terms"
                    required
                    style={{
                      width: "20px",
                      height: "20px",
                      background: "rgba(10, 10, 10, 0.8)",
                      border: "1px solid rgba(128, 128, 128, 0.3)",
                      borderRadius: "4px",
                      cursor: "pointer",
                      marginTop: "2px",
                      appearance: "none",
                      position: "relative",
                    }}
                    onChange={(e) => {
                      e.target.style.background = e.target.checked
                        ? "#b0b0b0"
                        : "rgba(10, 10, 10, 0.8)";
                    }}
                  />
                  <label
                    htmlFor="terms"
                    style={{
                      fontSize: "14px",
                      color: "#888888",
                      lineHeight: "1.5",
                    }}
                  >
                    I agree to the{" "}
                    <Link
                      href="/terms"
                      style={{
                        color: "#b0b0b0",
                        textDecoration: "none",
                        fontWeight: "600",
                        transition: "all 0.3s ease",
                        borderBottom: "1px solid transparent",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderBottomColor = "#b0b0b0";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderBottomColor = "transparent";
                      }}
                    >
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link
                      href="/privacy"
                      style={{
                        color: "#b0b0b0",
                        textDecoration: "none",
                        fontWeight: "600",
                        transition: "all 0.3s ease",
                        borderBottom: "1px solid transparent",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderBottomColor = "#b0b0b0";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderBottomColor = "transparent";
                      }}
                    >
                      Privacy Policy
                    </Link>
                  </label>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    width: "100%",
                    padding: "1.25rem",
                    background: "linear-gradient(135deg, #b0b0b0, #808080)",
                    border: "none",
                    borderRadius: "12px",
                    color: "#000000",
                    fontFamily: "Orbitron, sans-serif",
                    fontSize: "16px",
                    fontWeight: "600",
                    textTransform: "uppercase",
                    letterSpacing: "2px",
                    cursor: loading ? "not-allowed" : "pointer",
                    transition: "all 0.3s ease",
                    position: "relative",
                    overflow: "hidden",
                    opacity: loading ? 0.7 : 1,
                  }}
                  onMouseEnter={(e) => {
                    if (!loading) {
                      e.currentTarget.style.transform = "translateY(-3px)";
                      e.currentTarget.style.boxShadow =
                        "0 15px 40px rgba(255, 255, 255, 0.2)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!loading) {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "none";
                    }
                  }}
                >
                  {loading ? (
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "12px",
                      }}
                    >
                      <div
                        style={{
                          width: "20px",
                          height: "20px",
                          border: "3px solid rgba(0, 0, 0, 0.3)",
                          borderTopColor: "black",
                          borderRadius: "50%",
                          animation: "spin 1s linear infinite",
                        }}
                      ></div>
                      CREATING ACCOUNT...
                    </div>
                  ) : (
                    "INITIATE REGISTRATION"
                  )}
                </button>
              </form>

              {/* Links */}
              <div style={{ textAlign: "center" }}>
                <p
                  style={{
                    color: "#888888",
                    fontSize: "14px",
                    marginBottom: "1rem",
                    lineHeight: "1.6",
                  }}
                >
                  Already have neural access?{" "}
                  <Link
                    href="/login"
                    style={{
                      color: "#b0b0b0",
                      textDecoration: "none",
                      fontWeight: "600",
                      transition: "all 0.3s ease",
                      borderBottom: "1px solid transparent",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderBottomColor = "#b0b0b0";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderBottomColor = "transparent";
                    }}
                  >
                    Sign In
                  </Link>
                </p>
                <Link
                  href="/"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "8px",
                    color: "#606060",
                    fontSize: "14px",
                    textDecoration: "none",
                    transition: "all 0.3s ease",
                    padding: "0.5rem 1rem",
                    borderRadius: "8px",
                    border: "1px solid transparent",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = "#b0b0b0";
                    e.currentTarget.style.borderColor =
                      "rgba(128, 128, 128, 0.3)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = "#606060";
                    e.currentTarget.style.borderColor = "transparent";
                  }}
                >
                  <svg
                    style={{ width: "16px", height: "16px" }}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 19l-7-7m0 0l7-7m-7 7h18"
                    />
                  </svg>
                  Return to Terminal
                </Link>
              </div>
            </div>
          </div>

          {/* Features Banner */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: "20px",
              marginTop: "4rem",
              maxWidth: "1000px",
            }}
          >
            {[
              {
                icon: "⚡",
                title: "LIGHTNING FAST",
                desc: "Instant neural processing",
              },
              {
                icon: "🔒",
                title: "QUANTUM SECURE",
                desc: "Military-grade encryption",
              },
              {
                icon: "🌐",
                title: "GLOBAL NETWORK",
                desc: "Seamless cloud sync",
              },
            ].map((feature, index) => (
              <div
                key={index}
                style={{
                  background: "rgba(25, 25, 25, 0.8)",
                  backdropFilter: "blur(10px)",
                  border: "1px solid rgba(128, 128, 128, 0.2)",
                  borderRadius: "12px",
                  padding: "1.5rem",
                  textAlign: "center",
                  animation: `fadeInUp 1s ease-out ${0.8 + index * 0.1}s both`,
                }}
              >
                <div
                  style={{
                    fontSize: "24px",
                    marginBottom: "10px",
                  }}
                >
                  {feature.icon}
                </div>
                <h4
                  style={{
                    fontFamily: "Orbitron, sans-serif",
                    fontSize: "14px",
                    color: "#ffffff",
                    marginBottom: "5px",
                    letterSpacing: "1px",
                  }}
                >
                  {feature.title}
                </h4>
                <p
                  style={{
                    fontSize: "12px",
                    color: "#888888",
                  }}
                >
                  {feature.desc}
                </p>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div
            style={{
              marginTop: "3rem",
              textAlign: "center",
              color: "#606060",
              fontSize: "12px",
              animation: "fadeInUp 1s ease-out 1.2s both",
            }}
          >
            <p style={{ marginBottom: "0.5rem", letterSpacing: "1px" }}>
              TASKFLOW AI © 2024 • ADVANCED NEURAL TASK MANAGEMENT SYSTEM
            </p>
            <p style={{ color: "#505050", fontSize: "11px" }}>
              Quantum encrypted • All communications secured
            </p>
          </div>
        </div>

        {/* Floating Data Particles */}
        {isClient &&
          particles.map((particle) => (
            <div
              key={particle.id}
              style={{
                position: "absolute",
                top: `${particle.y}%`,
                left: `${particle.x}%`,
                width: `${particle.size}px`,
                height: `${particle.size}px`,
                background:
                  particle.id % 3 === 0
                    ? "#b0b0b0"
                    : particle.id % 3 === 1
                    ? "#808080"
                    : "#606060",
                borderRadius: "50%",
                animation: `float ${
                  Math.random() * 6 + 3
                }s ease-in-out infinite`,
                animationDelay: `${Math.random() * 3}s`,
                pointerEvents: "none",
                opacity: Math.random() * 0.2 + 0.05,
                filter: "blur(1px)",
              }}
            ></div>
          ))}
      </div>
    </>
  );
};

export default SignUp;
