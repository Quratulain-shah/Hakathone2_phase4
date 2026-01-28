import { useState, useEffect } from "react";
import Head from "next/head";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/router";

export default function Settings() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const userId = user?.id || "user_123";
  const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  const [activeTab, setActiveTab] = useState("account");
  const [userData, setUserData] = useState(null);
  const [settings, setSettings] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isClient, setIsClient] = useState(false);
  const [hologramProgress, setHologramProgress] = useState(0);
  const [scanPosition, setScanPosition] = useState(0);
  const [particles, setParticles] = useState([]);
  const [terminalMessages] = useState([
    "> SYSTEM SETTINGS LOADED",
    "> NEURAL PREFERENCES: ACTIVE",
    "> USER PROFILE: SYNCHRONIZED",
    "> AWAITING CONFIGURATION...",
  ]);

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

  // Fetch settings on mount
  useEffect(() => {
    if (userId) {
      fetchProfileAndSettings();
    }
  }, [userId]);

  const fetchProfileAndSettings = async () => {
    setIsLoading(true);
    try {
      // Fetch profile
      const profileResponse = await fetch(
        `${API_BASE_URL}/api/${userId}/profile`
      );
      const profileData = await profileResponse.json();

      // Fetch settings
      const settingsResponse = await fetch(
        `${API_BASE_URL}/api/${userId}/settings`
      );
      const settingsData = await settingsResponse.json();

      setUserData({
        name: profileData.name || user?.email?.split("@")[0] || "Neural User",
        email: profileData.email || user?.email || "user@taskflow.ai",
      });
      setSettings({
        ...settingsData,
        theme: settingsData.theme || "dark",
        language: settingsData.language || "en",
        notifications: settingsData.notifications || {
          email: true,
          push: true,
          sms: false,
        },
      });
    } catch (error) {
      console.error("Failed to fetch settings:", error);
      setUserData({
        name: user?.email?.split("@")[0] || "Neural User",
        email: user?.email || "user@taskflow.ai",
      });
      setSettings({
        notifications: { email: true, push: true, sms: false },
        theme: "dark",
        language: "en",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    if (field.includes(".")) {
      const [parent, child] = field.split(".");
      if (parent === "notifications") {
        setSettings((prev) => ({
          ...prev,
          notifications: {
            ...prev.notifications,
            [child]: value,
          },
        }));
      }
    } else if (field === "name" || field === "email") {
      setUserData((prev) => ({
        ...prev,
        [field]: value,
      }));
    } else {
      setSettings((prev) => ({
        ...prev,
        [field]: value,
      }));
    }
  };

  const handleSave = async () => {
    try {
      if (activeTab === "account") {
        // Update profile
        const response = await fetch(`${API_BASE_URL}/api/${userId}/profile`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: userData.name,
            email: userData.email,
          }),
        });

        if (!response.ok) throw new Error("Failed to update profile");
      } else {
        // Update settings
        const response = await fetch(`${API_BASE_URL}/api/${userId}/settings`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(settings),
        });

        if (!response.ok) throw new Error("Failed to update settings");
      }

      // Show success message in terminal
      setTerminalMessages((prev) => [...prev, "> SETTINGS SAVED SUCCESSFULLY"]);
    } catch (error) {
      console.error("Failed to save settings:", error);
      setTerminalMessages((prev) => [
        ...prev,
        "> ERROR: FAILED TO SAVE SETTINGS",
      ]);
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <>
      <Head>
        <title>System Settings - TaskFlow AI</title>
        <meta
          name="description"
          content="TaskFlow AI Neural Network Settings"
        />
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

        @keyframes typewriter {
          from {
            width: 0;
          }
          to {
            width: 100%;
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
          marginLeft: "50px",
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
            backgroundSize: "30px 30px",
            pointerEvents: "none",
          }}
        ></div>

        {/* Matrix Rain Effect */}
        {isClient &&
          [...Array(30)].map((_, i) => (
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
            padding: "2rem",
            position: "relative",
            zIndex: 2,
          }}
        >
          {/* Header Section */}
          <div
            style={{
              marginBottom: "3rem",
              animation: "fadeInUp 1s ease-out",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "2rem",
              }}
            >
              <div
                style={{ display: "flex", alignItems: "center", gap: "1rem" }}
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
                    cursor: "pointer",
                  }}
                  onClick={() => router.push("/dashboard")}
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
                      d="M10 19l-7-7m0 0l7-7m-7 7h18"
                    />
                  </svg>
                </div>
                <h1
                  style={{
                    fontFamily: "Orbitron, sans-serif",
                    fontSize: "36px",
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
              <div style={{ display: "flex", gap: "1rem" }}>
                <button
                  onClick={() => router.push("/dashboard")}
                  style={{
                    padding: "0.75rem 1.5rem",
                    background: "rgba(25, 25, 25, 0.8)",
                    border: "1px solid rgba(128, 128, 128, 0.3)",
                    borderRadius: "8px",
                    color: "#b0b0b0",
                    fontFamily: "Orbitron, sans-serif",
                    fontSize: "12px",
                    fontWeight: "600",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background =
                      "rgba(128, 128, 128, 0.1)";
                    e.currentTarget.style.color = "#ffffff";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "rgba(25, 25, 25, 0.8)";
                    e.currentTarget.style.color = "#b0b0b0";
                  }}
                >
                  Dashboard
                </button>
                <button
                  onClick={handleLogout}
                  style={{
                    padding: "0.75rem 1.5rem",
                    background: "rgba(128, 64, 64, 0.2)",
                    border: "1px solid rgba(255, 128, 128, 0.3)",
                    borderRadius: "8px",
                    color: "#ff8080",
                    fontFamily: "Orbitron, sans-serif",
                    fontSize: "12px",
                    fontWeight: "600",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background =
                      "rgba(255, 128, 128, 0.1)";
                    e.currentTarget.style.color = "#ffffff";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "rgba(128, 64, 64, 0.2)";
                    e.currentTarget.style.color = "#ff8080";
                  }}
                >
                  Logout
                </button>
              </div>
            </div>

            <div style={{ position: "relative", marginBottom: "1rem" }}>
              <h2
                style={{
                  fontFamily: "Orbitron, sans-serif",
                  fontSize: "28px",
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
                NEURAL SETTINGS TERMINAL
              </h2>
              <p
                style={{
                  color: "#888888",
                  fontSize: "16px",
                  maxWidth: "800px",
                  marginTop: "1rem",
                  lineHeight: "1.6",
                }}
              >
                Configure your neural network preferences and system parameters
              </p>
            </div>
          </div>

          {/* Main Content */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 2fr",
              gap: "3rem",
              flex: "1",
              animation: "fadeInUp 1s ease-out 0.5s both",
            }}
          >
            {/* Holographic Terminal */}
            <div
              style={{
                animation: "hologramFloat 6s ease-in-out infinite",
              }}
            >
              <div
                style={{
                  height: "500px",
                  position: "relative",
                  perspective: "1000px",
                }}
              >
                {/* Holographic Display */}
                <div
                  style={{
                    height: "100%",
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
                  

                  {/* Terminal Content */}
                  <div
                    style={{
                      padding: "30px",
                      height: "100%",
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    {/* Terminal Header */}
                    <div style={{ marginBottom: "20px" }}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: "15px",
                        }}
                      >
                        <span
                          style={{
                            fontFamily: "monospace",
                            color: "#4f46e5",
                            fontSize: "14px",
                          }}
                        ></span>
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
                              animation: "glow 2s infinite",
                            }}
                          ></div>
                          <span
                            style={{
                              fontFamily: "monospace",
                              fontSize: "12px",
                              color: "#10b981",
                            }}
                          >
                            ONLINE
                          </span>
                        </div>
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

                    {/* Terminal Messages */}
                    <div
                      style={{
                        flex: 1,
                        background: "rgba(0, 0, 0, 0.5)",
                        borderRadius: "10px",
                        padding: "20px",
                        fontFamily: "monospace",
                        fontSize: "14px",
                        lineHeight: "1.8",
                        overflowY: "auto",
                      }}
                    >
                      {terminalMessages.map((msg, index) => (
                        <div
                          key={index}
                          style={{
                            color:
                              index % 3 === 0
                                ? "#4f46e5"
                                : index % 3 === 1
                                ? "#10b981"
                                : "#f59e0b",
                            marginBottom: "8px",
                          }}
                        >
                          {msg}
                        </div>
                      ))}
                      <br />
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "5px",
                          color: "#f59e0b",
                        }}
                      >
                        {`> AWAITING CONFIGURATION`}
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
                          { label: "USER", color: "#4f46e5" },
                          { label: "SYS", color: "#10b981" },
                          { label: "NET", color: "#ec4899" },
                          { label: "CFG", color: "#f59e0b" },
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
                        {`v2.4.1 | NEURAL SETTINGS`}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Hologram Glow Effect */}
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: "100%",
                    background:
                      "radial-gradient(ellipse at center, rgba(79, 70, 229, 0.1) 0%, transparent 70%)",
                    borderRadius: "20px",
                    pointerEvents: "none",
                    filter: "blur(20px)",
                  }}
                ></div>
              </div>
            </div>

            {/* Settings Panel */}
            <div
              style={{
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
                animation: "fadeInUp 1s ease-out 0.7s both",
              }}
            >
             

              {/* Settings Header */}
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
                  NEURAL CONFIGURATION
                </h3>
                <p
                  style={{
                    color: "#888888",
                    fontSize: "14px",
                    lineHeight: "1.6",
                  }}
                >
                  Customize your TaskFlow AI experience
                </p>
              </div>

              {/* Settings Tabs */}
              <div
                style={{
                  display: "flex",
                  gap: "2rem",
                  marginBottom: "2rem",
                  borderBottom: "1px solid rgba(128, 128, 128, 0.3)",
                }}
              >
                {["account", "notifications", "appearance", "security"].map(
                  (tab, index) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTab(tab)}
                      style={{
                        padding: "0.75rem 0",
                        background: "none",
                        border: "none",
                        color: activeTab === tab ? "#ffffff" : "#888888",
                        fontFamily: "Orbitron, sans-serif",
                        fontSize: "12px",
                        fontWeight: "600",
                        textTransform: "uppercase",
                        letterSpacing: "1px",
                        cursor: "pointer",
                        position: "relative",
                        transition: "all 0.3s ease",
                      }}
                      onMouseEnter={(e) => {
                        if (activeTab !== tab) {
                          e.currentTarget.style.color = "#b0b0b0";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (activeTab !== tab) {
                          e.currentTarget.style.color = "#888888";
                        }
                      }}
                    >
                      {tab}
                      {activeTab === tab && (
                        <div
                          style={{
                            position: "absolute",
                            bottom: "-1px",
                            left: "0",
                            right: "0",
                            height: "2px",
                            background:
                              "linear-gradient(90deg, #b0b0b0, #808080)",
                          }}
                        ></div>
                      )}
                    </button>
                  )
                )}
              </div>

              {/* Tab Content */}
              {isLoading || !userData || !settings ? (
                <div style={{ textAlign: "center", padding: "3rem 0" }}>
                  <div
                    style={{
                      display: "inline-block",
                      width: "40px",
                      height: "40px",
                      border: "3px solid rgba(128, 128, 128, 0.3)",
                      borderTopColor: "#b0b0b0",
                      borderRadius: "50%",
                      animation: "spin 1s linear infinite",
                      marginBottom: "1rem",
                    }}
                  ></div>
                  <p style={{ color: "#888888" }}>
                    Loading neural configuration...
                  </p>
                </div>
              ) : (
                <div style={{ animation: "fadeInUp 0.5s ease-out" }}>
                  {/* Account Tab */}
                  {activeTab === "account" && (
                    <div>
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
                          NEURAL IDENTIFIER
                        </label>
                        <input
                          type="text"
                          value={userData.name}
                          onChange={(e) =>
                            handleInputChange("name", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "1rem 1.25rem",
                            background: "rgba(10, 10, 10, 0.8)",
                            border: "1px solid rgba(128, 128, 128, 0.3)",
                            borderRadius: "10px",
                            color: "#ffffff",
                            fontSize: "16px",
                            outline: "none",
                            transition: "all 0.3s ease",
                            fontFamily: "monospace",
                          }}
                          placeholder="Enter your neural identifier"
                          onFocus={(e) => {
                            e.target.style.borderColor = "#b0b0b0";
                            e.target.style.boxShadow =
                              "0 0 20px rgba(255, 255, 255, 0.1)";
                          }}
                          onBlur={(e) => {
                            e.target.style.borderColor =
                              "rgba(128, 128, 128, 0.3)";
                            e.target.style.boxShadow = "none";
                          }}
                        />
                      </div>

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
                          COMMUNICATION PROTOCOL
                        </label>
                        <input
                          type="email"
                          value={userData.email}
                          onChange={(e) =>
                            handleInputChange("email", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "1rem 1.25rem",
                            background: "rgba(10, 10, 10, 0.8)",
                            border: "1px solid rgba(128, 128, 128, 0.3)",
                            borderRadius: "10px",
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
                            e.target.style.borderColor =
                              "rgba(128, 128, 128, 0.3)";
                            e.target.style.boxShadow = "none";
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Notifications Tab */}
                  {activeTab === "notifications" && (
                    <div style={{ display: "grid", gap: "1rem" }}>
                      {Object.entries(settings.notifications).map(
                        ([key, value]) => (
                          <div
                            key={key}
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              padding: "1rem",
                              background: "rgba(10, 10, 10, 0.5)",
                              borderRadius: "10px",
                              border: "1px solid rgba(128, 128, 128, 0.2)",
                            }}
                          >
                            <div>
                              <div
                                style={{
                                  color: "#ffffff",
                                  fontFamily: "Orbitron, sans-serif",
                                  fontSize: "12px",
                                  textTransform: "uppercase",
                                  letterSpacing: "1px",
                                }}
                              >
                                {key.toUpperCase()} ALERTS
                              </div>
                              <div
                                style={{
                                  color: "#888888",
                                  fontSize: "12px",
                                  marginTop: "2px",
                                }}
                              >
                                Receive {key} notifications
                              </div>
                            </div>
                            <label
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                cursor: "pointer",
                              }}
                            >
                              <input
                                type="checkbox"
                                checked={value}
                                onChange={(e) =>
                                  handleInputChange(
                                    `notifications.${key}`,
                                    e.target.checked
                                  )
                                }
                                style={{ display: "none" }}
                              />
                              <div
                                style={{
                                  width: "48px",
                                  height: "24px",
                                  background: value
                                    ? "#4f46e5"
                                    : "rgba(128, 128, 128, 0.3)",
                                  borderRadius: "12px",
                                  position: "relative",
                                  transition: "all 0.3s ease",
                                }}
                              >
                                <div
                                  style={{
                                    position: "absolute",
                                    top: "2px",
                                    left: value ? "26px" : "2px",
                                    width: "20px",
                                    height: "20px",
                                    background: "#ffffff",
                                    borderRadius: "50%",
                                    transition: "all 0.3s ease",
                                    boxShadow: "0 2px 5px rgba(0, 0, 0, 0.2)",
                                  }}
                                ></div>
                              </div>
                            </label>
                          </div>
                        )
                      )}
                    </div>
                  )}

                  {/* Appearance Tab */}
                  {activeTab === "appearance" && (
                    <div style={{ display: "grid", gap: "1.5rem" }}>
                      <div>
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
                          VISUAL INTERFACE
                        </label>
                        <select
                          value={settings.theme}
                          onChange={(e) =>
                            handleInputChange("theme", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "1rem 1.25rem",
                            background: "rgba(10, 10, 10, 0.8)",
                            border: "1px solid rgba(128, 128, 128, 0.3)",
                            borderRadius: "10px",
                            color: "#ffffff",
                            fontSize: "16px",
                            outline: "none",
                            transition: "all 0.3s ease",
                            fontFamily: "monospace",
                          }}
                        >
                          <option value="dark">DARK MATRIX</option>
                          <option value="light">NEON LIGHT</option>
                          <option value="cyber">CYBERPUNK</option>
                          <option value="hologram">HOLOGRAM</option>
                        </select>
                      </div>

                      <div>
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
                          NEURAL LANGUAGE
                        </label>
                        <select
                          value={settings.language}
                          onChange={(e) =>
                            handleInputChange("language", e.target.value)
                          }
                          style={{
                            width: "100%",
                            padding: "1rem 1.25rem",
                            background: "rgba(10, 10, 10, 0.8)",
                            border: "1px solid rgba(128, 128, 128, 0.3)",
                            borderRadius: "10px",
                            color: "#ffffff",
                            fontSize: "16px",
                            outline: "none",
                            transition: "all 0.3s ease",
                            fontFamily: "monospace",
                          }}
                        >
                          <option value="en">ENGLISH (NEURAL)</option>
                          <option value="es">SPANISH</option>
                          <option value="fr">FRENCH</option>
                          <option value="de">GERMAN</option>
                          <option value="jp">JAPANESE</option>
                        </select>
                      </div>
                    </div>
                  )}

                  {/* Security Tab */}
                  {activeTab === "security" && (
                    <div style={{ display: "grid", gap: "1.5rem" }}>
                      <div>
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
                          CURRENT ACCESS KEY
                        </label>
                        <input
                          type="password"
                          style={{
                            width: "100%",
                            padding: "1rem 1.25rem",
                            background: "rgba(10, 10, 10, 0.8)",
                            border: "1px solid rgba(128, 128, 128, 0.3)",
                            borderRadius: "10px",
                            color: "#ffffff",
                            fontSize: "16px",
                            outline: "none",
                            transition: "all 0.3s ease",
                            fontFamily: "monospace",
                          }}
                          placeholder="••••••••"
                        />
                      </div>

                      <div>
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
                          NEW ACCESS KEY
                        </label>
                        <input
                          type="password"
                          style={{
                            width: "100%",
                            padding: "1rem 1.25rem",
                            background: "rgba(10, 10, 10, 0.8)",
                            border: "1px solid rgba(128, 128, 128, 0.3)",
                            borderRadius: "10px",
                            color: "#ffffff",
                            fontSize: "16px",
                            outline: "none",
                            transition: "all 0.3s ease",
                            fontFamily: "monospace",
                          }}
                          placeholder="••••••••"
                        />
                      </div>

                      <div>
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
                          CONFIRM ACCESS KEY
                        </label>
                        <input
                          type="password"
                          style={{
                            width: "100%",
                            padding: "1rem 1.25rem",
                            background: "rgba(10, 10, 10, 0.8)",
                            border: "1px solid rgba(128, 128, 128, 0.3)",
                            borderRadius: "10px",
                            color: "#ffffff",
                            fontSize: "16px",
                            outline: "none",
                            transition: "all 0.3s ease",
                            fontFamily: "monospace",
                          }}
                          placeholder="••••••••"
                        />
                      </div>
                    </div>
                  )}

                  {/* Save Button */}
                  <div
                    style={{
                      marginTop: "3rem",
                      display: "flex",
                      justifyContent: "flex-end",
                    }}
                  >
                    <button
                      onClick={handleSave}
                      style={{
                        padding: "1rem 2rem",
                        background: "linear-gradient(135deg, #b0b0b0, #808080)",
                        border: "none",
                        borderRadius: "10px",
                        color: "#000000",
                        fontFamily: "Orbitron, sans-serif",
                        fontSize: "14px",
                        fontWeight: "600",
                        textTransform: "uppercase",
                        letterSpacing: "2px",
                        cursor: "pointer",
                        transition: "all 0.3s ease",
                        position: "relative",
                        overflow: "hidden",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-3px)";
                        e.currentTarget.style.boxShadow =
                          "0 15px 40px rgba(255, 255, 255, 0.2)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow = "none";
                      }}
                    >
                      APPLY CONFIGURATION
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Features Footer */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 1fr)",
              gap: "20px",
              marginTop: "4rem",
            }}
          >
            {[
              {
                icon: "⚙️",
                title: "ADVANCED CONTROL",
                desc: "Full system customization",
              },
              {
                icon: "🔐",
                title: "QUANTUM ENCRYPTION",
                desc: "Military-grade security",
              },
              {
                icon: "⚡",
                title: "REAL-TIME SYNC",
                desc: "Instant configuration updates",
              },
              {
                icon: "🌐",
                title: "NEURAL NETWORK",
                desc: "Distributed intelligence",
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
                <div style={{ fontSize: "24px", marginBottom: "10px" }}>
                  {feature.icon}
                </div>
                <h4
                  style={{
                    fontFamily: "Orbitron, sans-serif",
                    fontSize: "12px",
                    color: "#ffffff",
                    marginBottom: "5px",
                    letterSpacing: "1px",
                    textTransform: "uppercase",
                  }}
                >
                  {feature.title}
                </h4>
                <p style={{ fontSize: "11px", color: "#888888" }}>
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
              TASKFLOW AI © 2024 • ADVANCED NEURAL CONFIGURATION SYSTEM
            </p>
            <p style={{ color: "#505050", fontSize: "11px" }}>
              Quantum encrypted • All settings secured • Version 2.4.1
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
}
