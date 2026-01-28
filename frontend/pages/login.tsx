import { FC, FormEvent, useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useAuth } from "@/contexts/AuthContext";

const Login: FC = () => {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [isClient, setIsClient] = useState(false);
  const [robotEye, setRobotEye] = useState(0);
  const [pulse, setPulse] = useState(false);
  const [scanPosition, setScanPosition] = useState(0);

  useEffect(() => {
    setIsClient(true);

    // Robot eye animation
    const eyeInterval = setInterval(() => {
      setRobotEye(Math.floor(Math.random() * 3));
    }, 2000);

    // Pulse animation
    const pulseInterval = setInterval(() => {
      setPulse(true);
      setTimeout(() => setPulse(false), 300);
    }, 1500);

    // Scan line animation
    const scanInterval = setInterval(() => {
      setScanPosition((prev) => (prev + 1) % 100);
    }, 50);

    return () => {
      clearInterval(eyeInterval);
      clearInterval(pulseInterval);
      clearInterval(scanInterval);
    };
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login({ email, password });
      const returnUrl = (router.query.returnUrl as string) || "/dashboard";
      router.push(returnUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Login - TaskFlow AI</title>
        <meta name="description" content="Access the TaskFlow AI System" />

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

        {/* Matrix Rain Effect - WHITE ONLY */}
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
              marginBottom: "4rem",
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
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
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
                SYSTEM ACCESS PORTAL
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
              Enter the neural network. Experience the future of task
              management.
            </p>
          </div>

          {/* Main Content - Robot & Form */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "6rem",
              width: "100%",
              maxWidth: "1400px",
              animation: "fadeInUp 1s ease-out 0.5s both",
            }}
          >
            {/* Giant Robot Character - Center Stage */}
            <div
              style={{
                flex: "1",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                animation: "float 4s ease-in-out infinite",
              }}
            >
              {/* Robot Head */}
              <div
                style={{
                  width: "300px",
                  height: "300px",
                  background:
                    "linear-gradient(135deg, #111111 0%, #1a1a1a 100%)",
                  borderRadius: "80px 80px 40px 40px",
                  position: "relative",
                  border: "4px solid #808080",
                  boxShadow: `
                  0 0 60px rgba(255, 255, 255, 0.1),
                  inset 0 0 30px rgba(255, 255, 255, 0.05)
                `,
                  marginBottom: "40px",
                  overflow: "hidden",
                }}
              >
                {/* Shine Effect */}
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background:
                      "linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent)",
                    transform: "rotate(45deg)",
                    animation: "shine 3s ease-in-out infinite",
                  }}
                ></div>

                {/* Robot Eyes */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "80px 40px 0",
                    gap: "40px",
                  }}
                >
                  <div
                    style={{
                      flex: 1,
                      height: "100px",
                      background: "rgba(20, 20, 20, 0.9)",
                      borderRadius: "20px",
                      position: "relative",
                      overflow: "hidden",
                      border: "3px solid #606060",
                      boxShadow: "inset 0 0 20px rgba(0, 0, 0, 0.5)",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        width: "50px",
                        height: "50px",
                        background:
                          robotEye === 0
                            ? "#4f46e5"
                            : robotEye === 1
                            ? "#8b5cf6"
                            : "#ec4899",
                        borderRadius: "50%",
                        boxShadow: "0 0 40px currentColor",
                        animation: "glow 2s infinite",
                        filter: "blur(1px)",
                      }}
                    ></div>
                    <div
                      style={{
                        position: "absolute",
                        top: "25%",
                        left: "25%",
                        width: "15px",
                        height: "15px",
                        background: "rgba(255, 255, 255, 0.3)",
                        borderRadius: "50%",
                        filter: "blur(2px)",
                      }}
                    ></div>
                  </div>
                  <div
                    style={{
                      flex: 1,
                      height: "100px",
                      background: "rgba(20, 20, 20, 0.9)",
                      borderRadius: "20px",
                      position: "relative",
                      overflow: "hidden",
                      border: "3px solid #606060",
                      boxShadow: "inset 0 0 20px rgba(0, 0, 0, 0.5)",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        width: "50px",
                        height: "50px",
                        background:
                          robotEye === 0
                            ? "#4f46e5"
                            : robotEye === 1
                            ? "#8b5cf6"
                            : "#ec4899",
                        borderRadius: "50%",
                        boxShadow: "0 0 40px currentColor",
                        animation: "glow 2s infinite 0.5s",
                        filter: "blur(1px)",
                      }}
                    ></div>
                    <div
                      style={{
                        position: "absolute",
                        top: "25%",
                        left: "25%",
                        width: "15px",
                        height: "15px",
                        background: "rgba(255, 255, 255, 0.3)",
                        borderRadius: "50%",
                        filter: "blur(2px)",
                      }}
                    ></div>
                  </div>
                </div>

                {/* Robot Mouth */}
                <div
                  style={{
                    position: "absolute",
                    bottom: "50px",
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: "120px",
                    height: "30px",
                    background:
                      "linear-gradient(90deg, #505050, #707070, #505050)",
                    borderRadius: "15px",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: "10px",
                    padding: "10px",
                    border: "2px solid #404040",
                  }}
                >
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      style={{
                        width: "12px",
                        height: "12px",
                        background: pulse
                          ? i % 2 === 0
                            ? "#4f46e5"
                            : "#ec4899"
                          : "#888888",
                        borderRadius: "50%",
                        animation: pulse ? "pulse 0.5s ease-in-out" : "none",
                        boxShadow: pulse ? "0 0 10px currentColor" : "none",
                      }}
                    ></div>
                  ))}
                </div>

                {/* Antenna */}
                <div
                  style={{
                    position: "absolute",
                    top: "-40px",
                    left: "50%",
                    transform: "translateX(-50%)",
                    width: "10px",
                    height: "40px",
                    background: "linear-gradient(to top, #808080, #b0b0b0)",
                    borderRadius: "5px 5px 0 0",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      top: "-10px",
                      left: "50%",
                      transform: "translateX(-50%)",
                      width: "20px",
                      height: "20px",
                      background: "#4f46e5",
                      borderRadius: "50%",
                      boxShadow: "0 0 20px #4f46e5",
                      animation: "glow 1.5s infinite",
                    }}
                  ></div>
                </div>
              </div>

              {/* Robot Body with Display */}
              <div
                style={{
                  width: "400px",
                  height: "250px",
                  background:
                    "linear-gradient(135deg, #111111 0%, #1a1a1a 100%)",
                  borderRadius: "40px",
                  border: "4px solid #808080",
                  position: "relative",
                  boxShadow: `
                  0 20px 60px rgba(0, 0, 0, 0.6),
                  0 0 40px rgba(255, 255, 255, 0.08),
                  inset 0 0 40px rgba(255, 255, 255, 0.05)
                `,
                  overflow: "hidden",
                }}
              >
                
                {/* Main Display */}
                <div
                  style={{
                    position: "absolute",
                    top: "40px",
                    left: "40px",
                    right: "40px",
                    bottom: "40px",
                    background: "rgba(0, 0, 0, 0.7)",
                    border: "2px solid #606060",
                    borderRadius: "20px",
                    padding: "20px",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      fontFamily: "monospace",
                      fontSize: "14px",
                      color: "#4f46e5",
                      lineHeight: "1.8",
                    }}
                  >
                    <div style={{ animation: "blink 1s infinite" }}>
                      {`> SYSTEM: ONLINE`}
                    </div>
                    <div style={{ color: "#10b981" }}>
                      {`> AI_CORE: ACTIVE`}
                    </div>
                    <div style={{ color: "#f59e0b" }}>
                      {`> SECURITY: ENABLED`}
                    </div>
                    <div style={{ color: "#ec4899" }}>
                      {`> AUTHENTICATION: READY`}
                    </div>
                    <br />
                    <div>{`> WELCOME TO TASKFLOW AI`}</div>
                    <div>{`> PLEASE ENTER CREDENTIALS`}</div>
                    <div
                      style={{
                        display: "inline-block",
                        width: "8px",
                        height: "18px",
                        background: "#4f46e5",
                        marginLeft: "5px",
                        animation: "blink 0.7s infinite",
                      }}
                    ></div>
                  </div>

                  {/* Status Bar */}
                  <div
                    style={{
                      position: "absolute",
                      bottom: "20px",
                      left: "20px",
                      right: "20px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div style={{ display: "flex", gap: "15px" }}>
                      <div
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
                            background: "#10b981",
                            borderRadius: "50%",
                            boxShadow: "0 0 10px #10b981",
                          }}
                        ></div>
                        <span
                          style={{
                            fontFamily: "monospace",
                            fontSize: "10px",
                            color: "#888888",
                          }}
                        >
                          SYS
                        </span>
                      </div>
                      <div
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
                            background: "#f59e0b",
                            borderRadius: "50%",
                            boxShadow: "0 0 10px #f59e0b",
                          }}
                        ></div>
                        <span
                          style={{
                            fontFamily: "monospace",
                            fontSize: "10px",
                            color: "#888888",
                          }}
                        >
                          AI
                        </span>
                      </div>
                      <div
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
                            background: "#ec4899",
                            borderRadius: "50%",
                            boxShadow: "0 0 10px #ec4899",
                          }}
                        ></div>
                        <span
                          style={{
                            fontFamily: "monospace",
                            fontSize: "10px",
                            color: "#888888",
                          }}
                        >
                          NET
                        </span>
                      </div>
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

              {/* Connection Lines */}
              <div
                style={{
                  position: "absolute",
                  top: "300px",
                  left: "50%",
                  transform: "translateX(-50%)",
                  width: "400px",
                  height: "20px",
                  display: "flex",
                  justifyContent: "center",
                  gap: "100px",
                }}
              >
                {[...Array(3)].map((_, i) => (
                  <div
                    key={i}
                    style={{
                      width: "2px",
                      height: "100%",
                      background:
                        "linear-gradient(to bottom, #b0b0b0, transparent)",
                      animation: `glow ${i + 1}s infinite ${i * 0.3}s`,
                    }}
                  ></div>
                ))}
              </div>
            </div>

            {/* Login Form - Right Side */}
            <div
              style={{
                flex: "1",
                maxWidth: "900px",
                background: "rgba(25, 25, 25, 0.8)",
                backdropFilter: "blur(10px)",
                border: "2px solid rgba(128, 128, 128, 0.3)",
                borderRadius: "20px",
                padding: "2rem",
                boxShadow: `
                0 20px 60px rgba(0, 0, 0, 0.5),
                0 0 30px rgba(255, 255, 255, 0.08)
              `,
                position: "relative",
                overflow: "hidden",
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
              <div style={{ marginBottom: "2.5rem" }}>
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
                  ACCESS PORTAL
                </h3>
                <p
                  style={{
                    color: "#888888",
                    fontSize: "14px",
                    lineHeight: "1.6",
                  }}
                >
                  Enter your credentials to connect with the AI network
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

              {/* Login Form */}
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
                <div style={{ marginBottom: "2.5rem" }}>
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
                      CONNECTING...
                    </div>
                  ) : (
                    "INITIATE CONNECTION"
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
                  First time accessing the system?{" "}
                  <Link
                    href="/signup"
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
                    Request Access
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
                      d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                    />
                  </svg>
                  Return to Terminal
                </Link>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div
            style={{
              marginTop: "4rem",
              textAlign: "center",
              color: "#606060",
              fontSize: "12px",
              animation: "fadeInUp 1s ease-out 1s both",
            }}
          >
            <p style={{ marginBottom: "0.5rem", letterSpacing: "1px" }}>
              TASKFLOW AI © 2024 • ADVANCED NEURAL TASK MANAGEMENT SYSTEM
            </p>
            <p style={{ color: "#505050", fontSize: "11px" }}>
              Secure connection established • All communications encrypted
            </p>
          </div>
        </div>

        {/* Floating Particles - GRAY ONLY */}
        {isClient &&
          [...Array(50)].map((_, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                width: `${Math.random() * 3 + 1}px`,
                height: `${Math.random() * 3 + 1}px`,
                background:
                  i % 3 === 0 ? "#b0b0b0" : i % 3 === 1 ? "#808080" : "#606060",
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

export default Login;
