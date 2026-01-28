import Head from "next/head";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { authService } from "@/services/auth";

export default function Profile() {
  const { user, loading: authLoading } = useAuth();
  const [userId, setUserId] = useState("");
  const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  const [userData, setUserData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [isClient, setIsClient] = useState(false);
  const [scanPosition, setScanPosition] = useState(0);
  const [particles, setParticles] = useState([]);

  // Set client-side only state
  useEffect(() => {
    setIsClient(true);
    // Generate particles once on client (avoid hydration mismatch)
    setParticles(
      Array.from({ length: 30 }, (_, i) => ({
        id: i,
        top: Math.random() * 100,
        left: Math.random() * 100,
        size: Math.random() * 2 + 1,
        color: i % 3 === 0 ? "#b0b0b0" : i % 3 === 1 ? "#808080" : "#606060",
        duration: Math.random() * 6 + 3,
        delay: Math.random() * 3,
        opacity: Math.random() * 0.15 + 0.05,
      }))
    );
  }, []);

  // Set userId only after auth is loaded (client-side only)
  useEffect(() => {
    if (!authLoading && user?.id) {
      setUserId(user.id);
    }
  }, [user, authLoading]);

  // Fetch profile when userId is available
  useEffect(() => {
    if (userId) {
      fetchProfile();
    }

    // Scan line animation
    const scanInterval = setInterval(() => {
      setScanPosition((prev) => (prev + 2) % 100);
    }, 50);

    return () => clearInterval(scanInterval);
  }, [userId]);

  const fetchProfile = async () => {
    setIsLoading(true);
    try {
      const token = authService.getAccessToken();
      const response = await fetch(`${API_BASE_URL}/api/${userId}/profile`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          // Token might be expired, try to refresh
          try {
            await authService.refreshAccessToken();
            const newToken = authService.getAccessToken();
            const retryResponse = await fetch(`${API_BASE_URL}/api/${userId}/profile`, {
              method: 'GET',
              headers: {
                'Authorization': `Bearer ${newToken}`,
                'Content-Type': 'application/json',
              },
            });
            if (!retryResponse.ok) {
              throw new Error('Retry failed');
            }
            const profileData = await retryResponse.json();
            setUserData(profileData);
            setEditData(profileData);
            setIsLoading(false);
            return;
          } catch (refreshError) {
            console.error('Token refresh failed');
            authService.clearTokens();
            window.location.href = '/login';
            return;
          }
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const profileData = await response.json();
      setUserData(profileData);
      setEditData(profileData);
    } catch (error) {
      console.error("Failed to fetch profile:", error);
      setUserData({
        name: user?.email?.split("@")[0] || "User",
        email: user?.email || "user@example.com",
        role: "User",
        join_date: "Recently",
        bio: "",
        location: "",
        website: "",
        tasks_completed: 0,
        projects_managed: 0,
        streak: 0,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditToggle = async () => {
    if (isEditing) {
      // Save changes via API
      try {
        const token = authService.getAccessToken();
        const response = await fetch(`${API_BASE_URL}/api/${userId}/profile`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
          },
          body: JSON.stringify({
            name: editData.name,
            email: editData.email,
            bio: editData.bio,
            location: editData.location,
            website: editData.website,
          }),
        });

        if (!response.ok) {
          if (response.status === 401) {
            try {
              await authService.refreshAccessToken();
              const newToken = authService.getAccessToken();
              const retryResponse = await fetch(`${API_BASE_URL}/api/${userId}/profile`, {
                method: "PUT",
                headers: {
                  "Content-Type": "application/json",
                  "Authorization": `Bearer ${newToken}`,
                },
                body: JSON.stringify({
                  name: editData.name,
                  email: editData.email,
                  bio: editData.bio,
                  location: editData.location,
                  website: editData.website,
                }),
              });
              if (!retryResponse.ok) {
                throw new Error('Retry failed');
              }
              const updatedProfile = await retryResponse.json();
              setUserData(updatedProfile);
              setEditData(updatedProfile);
              setIsEditing(false);
              return;
            } catch (refreshError) {
              console.error('Token refresh failed');
              authService.clearTokens();
              window.location.href = '/login';
              return;
            }
          }
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const updatedProfile = await response.json();
        setUserData(updatedProfile);
        setEditData(updatedProfile);
      } catch (error) {
        console.error("Failed to update profile:", error);
        alert("Failed to save changes. Please try again.");
        return; // Don't toggle editing mode on error
      }
    }
    setIsEditing(!isEditing);
  };

  const handleInputChange = (field, value) => {
    setEditData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <>
      <Head>
        <title>Profile - TaskFlow AI</title>
        <meta name="description" content="TaskFlow AI Profile" />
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

        @keyframes fadeInDown {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeInLeft {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes fadeInRight {
          from {
            opacity: 0;
            transform: translateX(20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes pulse {
          0% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
          100% {
            transform: scale(1);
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

        @keyframes spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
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

        .animate-fadeInUp {
          animation: fadeInUp 0.5s ease-out forwards;
        }

        .animate-fadeInDown {
          animation: fadeInDown 0.5s ease-out forwards;
        }

        .animate-fadeInLeft {
          animation: fadeInLeft 0.5s ease-out forwards;
        }

        .animate-fadeInRight {
          animation: fadeInRight 0.5s ease-out forwards;
        }

        .animate-pulse {
          animation: pulse 2s ease-in-out infinite;
        }

        .animate-glow {
          animation: glow 2s ease-in-out infinite;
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
        {/* Background Grid */}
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

        {/* Header */}
        <div
          style={{
            background: "rgba(25, 25, 25, 0.8)",
            backdropFilter: "blur(10px)",
            padding: "1.5rem 2rem",
            borderBottom: "1px solid rgba(128, 128, 128, 0.2)",
            position: "relative",
            overflow: "hidden",
            animation: "fadeInDown 0.5s ease-out",
          }}
        >
          

          <div style={{ position: "relative", zIndex: 2 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "1rem",
                marginBottom: "0.5rem",
              }}
            >
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  background: "linear-gradient(135deg, #b0b0b0, #808080)",
                  borderRadius: "10px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  boxShadow: "0 0 20px rgba(255, 255, 255, 0.1)",
                }}
              >
                <svg
                  style={{ width: "24px", height: "24px", color: "white" }}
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
              <div>
                <h1
                  style={{
                    fontFamily: "Orbitron, sans-serif",
                    fontSize: "28px",
                    fontWeight: "700",
                    background: "linear-gradient(135deg, #ffffff, #b0b0b0)",
                    WebkitBackgroundClip: "text",
                    WebkitTextFillColor: "transparent",
                    backgroundClip: "text",
                    letterSpacing: "1px",
                  }}
                >
                  NEURAL PROFILE
                </h1>
                <p style={{ color: "#888888", fontSize: "14px" }}>
                  Manage your neural network identity
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "1.5rem 2rem",
          }}
        >
          <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
            {isLoading || !userData ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "3rem",
                  animation: "fadeInUp 0.5s ease-out",
                }}
              >
                <div
                  style={{
                    display: "inline-block",
                    width: "50px",
                    height: "50px",
                    border: "4px solid rgba(128, 128, 128, 0.3)",
                    borderTopColor: "#b0b0b0",
                    borderRadius: "50%",
                    animation: "spin 1s linear infinite",
                    marginBottom: "1rem",
                  }}
                ></div>
                <p style={{ color: "#888888" }}>LOADING NEURAL PROFILE...</p>
              </div>
            ) : (
              <div
                style={{
                  background: "rgba(25, 25, 25, 0.8)",
                  backdropFilter: "blur(10px)",
                  border: "1px solid rgba(128, 128, 128, 0.2)",
                  borderRadius: "20px",
                  padding: "2rem",
                  animation: "fadeInUp 0.5s ease-out",
                  position: "relative",
                  overflow: "hidden",
                }}
              >
                {/* Card Glow Effect */}
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    height: "100%",
                    background:
                      "radial-gradient(ellipse at center, rgba(79, 70, 229, 0.05) 0%, transparent 70%)",
                    pointerEvents: "none",
                  }}
                ></div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "2rem",
                    position: "relative",
                    zIndex: 1,
                  }}
                >
                  {/* Profile Header */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "1.5rem",
                      paddingBottom: "2rem",
                      borderBottom: "1px solid rgba(128, 128, 128, 0.2)",
                    }}
                  >
                    <div style={{ position: "relative" }}>
                      <div
                        style={{
                          width: "120px",
                          height: "120px",
                          borderRadius: "50%",
                          background:
                            "linear-gradient(135deg, #111111, #1a1a1a)",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          border: "3px solid rgba(128, 128, 128, 0.3)",
                          boxShadow: "0 0 30px rgba(255, 255, 255, 0.1)",
                          animation: "pulse 4s ease-in-out infinite",
                          position: "relative",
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
                              "linear-gradient(45deg, transparent, rgba(255, 255, 255, 0.1), transparent)",
                            transform: "translateX(-100%)",
                            animation: "shine 3s ease-in-out infinite",
                          }}
                        ></div>
                        <span
                          style={{
                            fontSize: "48px",
                            fontWeight: "bold",
                            color: "#b0b0b0",
                            textShadow: "0 0 20px rgba(255, 255, 255, 0.3)",
                          }}
                        >
                          {userData.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    </div>
                    <div style={{ textAlign: "center" }}>
                      <h2
                        style={{
                          fontSize: "28px",
                          fontWeight: "700",
                          color: "#ffffff",
                          marginBottom: "0.5rem",
                          fontFamily: "Orbitron, sans-serif",
                          letterSpacing: "1px",
                        }}
                      >
                        {userData.name}
                      </h2>
                      <div
                        style={{
                          display: "inline-block",
                          padding: "0.25rem 1rem",
                          background: "rgba(79, 70, 229, 0.2)",
                          border: "1px solid rgba(79, 70, 229, 0.3)",
                          borderRadius: "20px",
                          color: "#8b5cf6",
                          fontSize: "14px",
                          fontWeight: "600",
                        }}
                      >
                        {userData.role}
                      </div>
                      <p
                        style={{
                          color: "#888888",
                          marginTop: "0.5rem",
                          fontSize: "14px",
                        }}
                      >
                        Neural member since {userData.join_date}
                      </p>
                    </div>

                    <button
                      onClick={handleEditToggle}
                      style={{
                        padding: "0.75rem 2rem",
                        background: "linear-gradient(135deg, #b0b0b0, #808080)",
                        border: "none",
                        borderRadius: "10px",
                        color: "#000000",
                        fontFamily: "Orbitron, sans-serif",
                        fontSize: "14px",
                        fontWeight: "600",
                        textTransform: "uppercase",
                        letterSpacing: "1px",
                        cursor: "pointer",
                        transition: "all 0.3s ease",
                        boxShadow: "0 0 20px rgba(255, 255, 255, 0.1)",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-2px)";
                        e.currentTarget.style.boxShadow =
                          "0 10px 30px rgba(255, 255, 255, 0.2)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow =
                          "0 0 20px rgba(255, 255, 255, 0.1)";
                      }}
                    >
                      {isEditing ? (
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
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
                              d="M5 13l4 4L19 7"
                            />
                          </svg>
                          SAVE PROFILE DATA
                        </div>
                      ) : (
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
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
                              d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                            />
                          </svg>
                          EDIT NEURAL PROFILE
                        </div>
                      )}
                    </button>
                  </div>

                  {/* Profile Content */}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "2rem",
                    }}
                  >
                    {/* Personal Information */}
                    <div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          marginBottom: "1.5rem",
                          paddingBottom: "0.5rem",
                          borderBottom: "1px solid rgba(128, 128, 128, 0.2)",
                        }}
                      >
                        <div
                          style={{
                            width: "30px",
                            height: "30px",
                            background: "rgba(79, 70, 229, 0.1)",
                            borderRadius: "6px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <svg
                            style={{
                              width: "16px",
                              height: "16px",
                              color: "#8b5cf6",
                            }}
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
                        <h3
                          style={{
                            fontFamily: "Orbitron, sans-serif",
                            fontSize: "18px",
                            fontWeight: "600",
                            color: "#ffffff",
                            textTransform: "uppercase",
                            letterSpacing: "1px",
                          }}
                        >
                          NEURAL IDENTITY DATA
                        </h3>
                      </div>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns:
                            "repeat(auto-fit, minmax(250px, 1fr))",
                          gap: "1.5rem",
                        }}
                      >
                        {[
                          { label: "NEURAL ID", field: "name", type: "text" },
                          {
                            label: "QUANTUM EMAIL",
                            field: "email",
                            type: "email",
                          },
                          {
                            label: "GEO-LOCATION",
                            field: "location",
                            type: "text",
                          },
                          {
                            label: "NETWORK NODE",
                            field: "website",
                            type: "text",
                          },
                        ].map((item) => (
                          <div key={item.field}>
                            <label
                              style={{
                                display: "block",
                                fontFamily: "Orbitron, sans-serif",
                                fontSize: "12px",
                                color: "#888888",
                                textTransform: "uppercase",
                                letterSpacing: "1px",
                                marginBottom: "0.5rem",
                              }}
                            >
                              {item.label}
                            </label>
                            {isEditing ? (
                              <input
                                type={item.type}
                                value={editData[item.field] || ""}
                                onChange={(e) =>
                                  handleInputChange(item.field, e.target.value)
                                }
                                style={{
                                  width: "100%",
                                  padding: "0.75rem 1rem",
                                  background: "rgba(10, 10, 10, 0.8)",
                                  border: "1px solid rgba(128, 128, 128, 0.3)",
                                  borderRadius: "8px",
                                  color: "#ffffff",
                                  fontSize: "14px",
                                  outline: "none",
                                  transition: "all 0.3s ease",
                                  fontFamily: "monospace",
                                }}
                                onFocus={(e) => {
                                  e.target.style.borderColor = "#b0b0b0";
                                  e.target.style.boxShadow =
                                    "0 0 15px rgba(255, 255, 255, 0.1)";
                                }}
                                onBlur={(e) => {
                                  e.target.style.borderColor =
                                    "rgba(128, 128, 128, 0.3)";
                                  e.target.style.boxShadow = "none";
                                }}
                              />
                            ) : (
                              <div
                                style={{
                                  padding: "0.75rem 1rem",
                                  background: "rgba(10, 10, 10, 0.8)",
                                  border: "1px solid rgba(128, 128, 128, 0.2)",
                                  borderRadius: "8px",
                                  color: "#ffffff",
                                  fontSize: "14px",
                                  fontFamily: "monospace",
                                  minHeight: "44px",
                                  display: "flex",
                                  alignItems: "center",
                                }}
                              >
                                {userData[item.field] || "NOT SPECIFIED"}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Bio Section */}
                    <div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          marginBottom: "1rem",
                          paddingBottom: "0.5rem",
                          borderBottom: "1px solid rgba(128, 128, 128, 0.2)",
                        }}
                      >
                        <div
                          style={{
                            width: "30px",
                            height: "30px",
                            background: "rgba(236, 72, 153, 0.1)",
                            borderRadius: "6px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <svg
                            style={{
                              width: "16px",
                              height: "16px",
                              color: "#ec4899",
                            }}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                          </svg>
                        </div>
                        <h3
                          style={{
                            fontFamily: "Orbitron, sans-serif",
                            fontSize: "18px",
                            fontWeight: "600",
                            color: "#ffffff",
                            textTransform: "uppercase",
                            letterSpacing: "1px",
                          }}
                        >
                          NEURAL BIOGRAPHY
                        </h3>
                      </div>
                      {isEditing ? (
                        <textarea
                          value={editData.bio || ""}
                          onChange={(e) =>
                            handleInputChange("bio", e.target.value)
                          }
                          rows="4"
                          style={{
                            width: "100%",
                            padding: "1rem",
                            background: "rgba(10, 10, 10, 0.8)",
                            border: "1px solid rgba(128, 128, 128, 0.3)",
                            borderRadius: "8px",
                            color: "#ffffff",
                            fontSize: "14px",
                            outline: "none",
                            transition: "all 0.3s ease",
                            fontFamily: "monospace",
                            resize: "vertical",
                          }}
                          onFocus={(e) => {
                            e.target.style.borderColor = "#b0b0b0";
                            e.target.style.boxShadow =
                              "0 0 15px rgba(255, 255, 255, 0.1)";
                          }}
                          onBlur={(e) => {
                            e.target.style.borderColor =
                              "rgba(128, 128, 128, 0.3)";
                            e.target.style.boxShadow = "none";
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            padding: "1rem",
                            background: "rgba(10, 10, 10, 0.8)",
                            border: "1px solid rgba(128, 128, 128, 0.2)",
                            borderRadius: "8px",
                            color: "#ffffff",
                            fontSize: "14px",
                            fontFamily: "monospace",
                            lineHeight: "1.6",
                            minHeight: "120px",
                          }}
                        >
                          {userData.bio || "No biography data available..."}
                        </div>
                      )}
                    </div>

                    {/* Statistics */}
                    <div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          marginBottom: "1.5rem",
                          paddingBottom: "0.5rem",
                          borderBottom: "1px solid rgba(128, 128, 128, 0.2)",
                        }}
                      >
                        <div
                          style={{
                            width: "30px",
                            height: "30px",
                            background: "rgba(16, 185, 129, 0.1)",
                            borderRadius: "6px",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <svg
                            style={{
                              width: "16px",
                              height: "16px",
                              color: "#10b981",
                            }}
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                            />
                          </svg>
                        </div>
                        <h3
                          style={{
                            fontFamily: "Orbitron, sans-serif",
                            fontSize: "18px",
                            fontWeight: "600",
                            color: "#ffffff",
                            textTransform: "uppercase",
                            letterSpacing: "1px",
                          }}
                        >
                          NEURAL PERFORMANCE METRICS
                        </h3>
                      </div>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns:
                            "repeat(auto-fit, minmax(200px, 1fr))",
                          gap: "1rem",
                        }}
                      >
                        {[
                          {
                            label: "TASKS COMPLETED",
                            value: userData.tasks_completed,
                            color: "#4f46e5",
                            icon: "✓",
                          },
                          {
                            label: "PROJECTS MANAGED",
                            value: userData.projects_managed,
                            color: "#f59e0b",
                            icon: "📊",
                          },
                          {
                            label: "STREAK",
                            value: `${userData.streak} days`,
                            color: "#10b981",
                            icon: "🔥",
                          },
                        ].map((stat, index) => (
                          <div
                            key={stat.label}
                            style={{
                              background: "rgba(20, 20, 20, 0.9)",
                              border: `1px solid ${stat.color}30`,
                              borderRadius: "12px",
                              padding: "1.5rem",
                              textAlign: "center",
                              animation: `fadeInUp 0.5s ease-out ${
                                0.2 + index * 0.1
                              }s both`,
                              position: "relative",
                              overflow: "hidden",
                            }}
                          >
                            {/* Glow Effect */}
                            <div
                              style={{
                                position: "absolute",
                                top: 0,
                                left: 0,
                                right: 0,
                                height: "100%",
                                background: `radial-gradient(ellipse at center, ${stat.color}10, transparent 70%)`,
                                pointerEvents: "none",
                              }}
                            ></div>

                            <div
                              style={{
                                fontSize: "24px",
                                marginBottom: "0.5rem",
                                color: stat.color,
                              }}
                            >
                              {stat.icon}
                            </div>
                            <div
                              style={{
                                fontSize: "32px",
                                fontWeight: "700",
                                color: stat.color,
                                marginBottom: "0.25rem",
                                textShadow: `0 0 20px ${stat.color}40`,
                              }}
                            >
                              {stat.value}
                            </div>
                            <div
                              style={{
                                fontSize: "12px",
                                color: "#888888",
                                fontFamily: "Orbitron, sans-serif",
                                letterSpacing: "1px",
                                textTransform: "uppercase",
                              }}
                            >
                              {stat.label}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Floating Data Particles */}
        {isClient && particles.map((p) => (
          <div
            key={p.id}
            style={{
              position: "absolute",
              top: `${p.top}%`,
              left: `${p.left}%`,
              width: `${p.size}px`,
              height: `${p.size}px`,
              background: p.color,
              borderRadius: "50%",
              animation: `float ${p.duration}s ease-in-out infinite`,
              animationDelay: `${p.delay}s`,
              pointerEvents: "none",
              opacity: p.opacity,
              filter: "blur(1px)",
            }}
          ></div>
        ))}
      </div>
    </>
  );
}
