import Head from "next/head";
import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { authService } from "@/services/auth";

export default function Projects() {
  const { user, loading: authLoading } = useAuth();
  const [userId, setUserId] = useState("");
  const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const [newProject, setNewProject] = useState({
    name: "",
    description: "",
    dueDate: "",
  });

  // Set userId only after auth is loaded (client-side only)
  useEffect(() => {
    if (!authLoading && user?.id) {
      setUserId(user.id);
    }
  }, [user, authLoading]);

  // Fetch projects when userId is available
  useEffect(() => {
    if (userId) {
      fetchProjects();
    }
  }, [userId]);

  const fetchProjects = async () => {
    setIsLoading(true);
    try {
      const token = authService.getAccessToken();
      const response = await fetch(`${API_BASE_URL}/api/${userId}/projects`, {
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
            const retryResponse = await fetch(`${API_BASE_URL}/api/${userId}/projects`, {
              method: 'GET',
              headers: {
                'Authorization': `Bearer ${newToken}`,
                'Content-Type': 'application/json',
              },
            });
            if (!retryResponse.ok) {
              throw new Error('Retry failed');
            }
            const projectsData = await retryResponse.json();
            const enhancedProjects = projectsData.map((project) => ({
              ...project,
              progress: project.tasks?.progress || (project.status === "completed" ? 100 : 0),
              members: project.tasks?.members || 1,
              dueDate: project.due_date || null,
            }));
            setProjects(enhancedProjects);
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

      const projectsData = await response.json();
      // Calculate progress from task stats
      const enhancedProjects = projectsData.map((project) => ({
        ...project,
        progress:
          project.tasks?.progress || (project.status === "completed" ? 100 : 0),
        members: project.tasks?.members || 1,
        dueDate: project.due_date || null,
      }));
      setProjects(enhancedProjects);
    } catch (error) {
      console.error("Failed to fetch projects:", error);
      setProjects([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateProject = async () => {
    if (!newProject.name.trim()) return;

    try {
      const token = authService.getAccessToken();
      const response = await fetch(`${API_BASE_URL}/api/${userId}/projects`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: newProject.name,
          description: newProject.description || null,
          due_date: newProject.dueDate || null,
        }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          try {
            await authService.refreshAccessToken();
            const newToken = authService.getAccessToken();
            const retryResponse = await fetch(`${API_BASE_URL}/api/${userId}/projects`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${newToken}`,
              },
              body: JSON.stringify({
                name: newProject.name,
                description: newProject.description || null,
                due_date: newProject.dueDate || null,
              }),
            });
            if (!retryResponse.ok) {
              throw new Error('Retry failed');
            }
            const createdProject = await retryResponse.json();
            setProjects([
              {
                ...createdProject,
                progress: 0,
                members: 1,
                dueDate: createdProject.due_date,
                tasks: { completed: 0, total: 0 },
              },
              ...projects,
            ]);
            setNewProject({ name: "", description: "", dueDate: "" });
            setShowNewProjectModal(false);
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

      const createdProject = await response.json();

      // Add to local state
      setProjects([
        {
          ...createdProject,
          progress: 0,
          members: 1,
          dueDate: createdProject.due_date,
          tasks: { completed: 0, total: 0 },
        },
        ...projects,
      ]);

      setNewProject({ name: "", description: "", dueDate: "" });
      setShowNewProjectModal(false);
    } catch (error) {
      console.error("Failed to create project:", error);
      alert("Failed to create project. Please try again.");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "active":
        return {
          bg: "rgba(20, 184, 166, 0.2)",
          text: "#14b8a6",
          border: "rgba(20, 184, 166, 0.4)",
        };
      case "completed":
        return {
          bg: "rgba(34, 197, 94, 0.2)",
          text: "#22c55e",
          border: "rgba(34, 197, 94, 0.4)",
        };
      case "pending":
        return {
          bg: "rgba(234, 179, 8, 0.2)",
          text: "#eab308",
          border: "rgba(234, 179, 8, 0.4)",
        };
      default:
        return {
          bg: "rgba(100, 116, 139, 0.2)",
          text: "#64748b",
          border: "rgba(100, 116, 139, 0.4)",
        };
    }
  };

  return (
    <>
      <Head>
        <title>Projects - TaskFlow AI</title>
        <meta name="description" content="TaskFlow AI Projects" />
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
        {[...Array(40)].map((_, i) => (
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
              animation: `matrixRain ${Math.random() * 3 + 1}s linear infinite`,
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
            marginLeft: "100px",
          }}
        >
          {/* Header */}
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
                marginBottom: "1rem",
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
                    animation: "glow 2s infinite",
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
                <div>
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
                    PROJECTS
                  </h1>
                  <p
                    style={{
                      color: "#888888",
                      fontSize: "14px",
                      marginTop: "0.25rem",
                    }}
                  >
                    Neural Network Management System
                  </p>
                </div>
              </div>

              {/* New Project Button */}
              <button
                onClick={() => setShowNewProjectModal(true)}
                style={{
                  padding: "0.75rem 1.5rem",
                  background: "linear-gradient(135deg, #b0b0b0, #808080)",
                  border: "none",
                  borderRadius: "12px",
                  color: "#000000",
                  fontFamily: "Orbitron, sans-serif",
                  fontSize: "14px",
                  fontWeight: "600",
                  textTransform: "uppercase",
                  letterSpacing: "1px",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                  position: "relative",
                  overflow: "hidden",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.boxShadow =
                    "0 10px 30px rgba(255, 255, 255, 0.2)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <div
                  style={{ display: "flex", alignItems: "center", gap: "8px" }}
                >
                  <svg
                    style={{ width: "18px", height: "18px" }}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 4v16m8-8H4"
                    />
                  </svg>
                  NEW PROJECT
                </div>
              </button>
            </div>

            {/* Stats Bar - Original */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "1.5rem",
                marginTop: "2rem",
              }}
            >
              <div
                style={{
                  background: "rgba(25, 25, 25, 0.6)",
                  border: "1px solid rgba(128, 128, 128, 0.2)",
                  borderRadius: "12px",
                  padding: "1.5rem",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-5px)";
                  e.currentTarget.style.boxShadow =
                    "0 15px 40px rgba(255, 255, 255, 0.1)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <div
                  style={{
                    fontSize: "12px",
                    color: "#888888",
                    marginBottom: "0.5rem",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                  }}
                >
                  ACTIVE PROJECTS
                </div>
                <div
                  style={{
                    fontSize: "32px",
                    fontFamily: "Orbitron, sans-serif",
                    fontWeight: "700",
                  }}
                >
                  {projects.filter((p) => p.status === "active").length}
                </div>
              </div>
              <div
                style={{
                  background: "rgba(25, 25, 25, 0.6)",
                  border: "1px solid rgba(128, 128, 128, 0.2)",
                  borderRadius: "12px",
                  padding: "1.5rem",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-5px)";
                  e.currentTarget.style.boxShadow =
                    "0 15px 40px rgba(255, 255, 255, 0.1)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <div
                  style={{
                    fontSize: "12px",
                    color: "#888888",
                    marginBottom: "0.5rem",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                  }}
                >
                  COMPLETION RATE
                </div>
                <div
                  style={{
                    fontSize: "32px",
                    fontFamily: "Orbitron, sans-serif",
                    fontWeight: "700",
                    color: "#14b8a6",
                  }}
                >
                  {projects.length > 0
                    ? Math.round(
                        projects.reduce((sum, p) => sum + p.progress, 0) /
                          projects.length
                      )
                    : 0}
                  %
                </div>
              </div>
              <div
                style={{
                  background: "rgba(25, 25, 25, 0.6)",
                  border: "1px solid rgba(128, 128, 128, 0.2)",
                  borderRadius: "12px",
                  padding: "1.5rem",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-5px)";
                  e.currentTarget.style.boxShadow =
                    "0 15px 40px rgba(255, 255, 255, 0.1)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <div
                  style={{
                    fontSize: "12px",
                    color: "#888888",
                    marginBottom: "0.5rem",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                  }}
                >
                  TOTAL TASKS
                </div>
                <div
                  style={{
                    fontSize: "32px",
                    fontFamily: "Orbitron, sans-serif",
                    fontWeight: "700",
                  }}
                >
                  {projects.reduce((sum, p) => sum + (p.tasks?.total || 0), 0)}
                </div>
              </div>
              <div
                style={{
                  background: "rgba(25, 25, 25, 0.6)",
                  border: "1px solid rgba(128, 128, 128, 0.2)",
                  borderRadius: "12px",
                  padding: "1.5rem",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-5px)";
                  e.currentTarget.style.boxShadow =
                    "0 15px 40px rgba(255, 255, 255, 0.1)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                <div
                  style={{
                    fontSize: "12px",
                    color: "#888888",
                    marginBottom: "0.5rem",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                  }}
                >
                  TEAM SIZE
                </div>
                <div
                  style={{
                    fontSize: "32px",
                    fontFamily: "Orbitron, sans-serif",
                    fontWeight: "700",
                  }}
                >
                  {projects.reduce((sum, p) => sum + (p.members || 0), 0)}
                </div>
              </div>
            </div>
          </div>

          {/* Main Content - Projects Grid Only */}
          <div style={{ flex: 1, animation: "fadeInUp 1s ease-out 0.5s both" }}>
            {isLoading ? (
              <div style={{ textAlign: "center", padding: "4rem" }}>
                <div
                  style={{
                    display: "inline-block",
                    width: "60px",
                    height: "60px",
                    border: "4px solid rgba(128, 128, 128, 0.3)",
                    borderTopColor: "#b0b0b0",
                    borderRadius: "50%",
                    animation: "spin 1s linear infinite",
                    marginBottom: "1.5rem",
                  }}
                ></div>
                <div
                  style={{
                    fontSize: "18px",
                    color: "#888888",
                    fontFamily: "Orbitron, sans-serif",
                    letterSpacing: "1px",
                  }}
                >
                  LOADING PROJECTS...
                </div>
                <div
                  style={{
                    fontSize: "14px",
                    color: "#606060",
                    marginTop: "0.5rem",
                  }}
                >
                  Accessing neural network database
                </div>
              </div>
            ) : projects.length === 0 ? (
              <div style={{ textAlign: "center", padding: "4rem" }}>
                <div
                  style={{
                    width: "120px",
                    height: "120px",
                    background: "rgba(25, 25, 25, 0.6)",
                    border: "2px solid rgba(128, 128, 128, 0.3)",
                    borderRadius: "30px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 2rem",
                  }}
                >
                  <svg
                    style={{ width: "60px", height: "60px", color: "#606060" }}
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
                <h3
                  style={{
                    fontSize: "24px",
                    fontFamily: "Orbitron, sans-serif",
                    fontWeight: "600",
                    color: "#ffffff",
                    marginBottom: "1rem",
                  }}
                >
                  NO PROJECTS DETECTED
                </h3>
                <p
                  style={{
                    color: "#888888",
                    fontSize: "16px",
                    marginBottom: "2rem",
                    maxWidth: "400px",
                    margin: "0 auto 2rem",
                  }}
                >
                  Initialize new project to begin neural task management
                </p>
                <button
                  onClick={() => setShowNewProjectModal(true)}
                  style={{
                    padding: "1rem 2rem",
                    background: "linear-gradient(135deg, #b0b0b0, #808080)",
                    border: "none",
                    borderRadius: "12px",
                    color: "#000000",
                    fontFamily: "Orbitron, sans-serif",
                    fontSize: "14px",
                    fontWeight: "600",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-2px)";
                    e.currentTarget.style.boxShadow =
                      "0 10px 30px rgba(255, 255, 255, 0.2)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  INITIALIZE PROJECT
                </button>
              </div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(350px, 1fr))",
                  gap: "1.5rem",
                }}
              >
                {projects.map((project, index) => {
                  const statusColor = getStatusColor(project.status);
                  return (
                    <div
                      key={project.id}
                      style={{
                        background: "rgba(25, 25, 25, 0.6)",
                        backdropFilter: "blur(10px)",
                        border: `1px solid ${statusColor.border}`,
                        borderRadius: "16px",
                        padding: "1.5rem",
                        transition: "all 0.3s ease",
                        animation: "fadeInUp 0.5s ease-out",
                        animationDelay: `${index * 0.1}s`,
                        animationFillMode: "both",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "translateY(-5px)";
                        e.currentTarget.style.boxShadow = `0 20px 40px rgba(0, 0, 0, 0.4), 0 0 30px ${statusColor.border}`;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow = "none";
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          marginBottom: "1rem",
                        }}
                      >
                        <h3
                          style={{
                            fontSize: "18px",
                            fontWeight: "600",
                            color: "#ffffff",
                            fontFamily: "Orbitron, sans-serif",
                            letterSpacing: "0.5px",
                          }}
                        >
                          {project.name}
                        </h3>
                        <span
                          style={{
                            fontSize: "10px",
                            padding: "0.25rem 0.75rem",
                            borderRadius: "12px",
                            background: statusColor.bg,
                            color: statusColor.text,
                            border: `1px solid ${statusColor.border}`,
                            textTransform: "uppercase",
                            fontWeight: "600",
                            letterSpacing: "0.5px",
                          }}
                        >
                          {project.status}
                        </span>
                      </div>

                      <p
                        style={{
                          color: "#888888",
                          fontSize: "14px",
                          marginBottom: "1.5rem",
                          lineHeight: "1.6",
                        }}
                      >
                        {project.description}
                      </p>

                      {/* Progress Bar - Original Style */}
                      <div style={{ marginBottom: "1.5rem" }}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            fontSize: "12px",
                            marginBottom: "0.5rem",
                          }}
                        >
                          <span
                            style={{
                              color: "#888888",
                              textTransform: "uppercase",
                              letterSpacing: "0.5px",
                            }}
                          >
                            Progress
                          </span>
                          <span
                            style={{
                              color: "#ffffff",
                              fontFamily: "Orbitron, sans-serif",
                              fontWeight: "500",
                            }}
                          >
                            {project.progress}%
                          </span>
                        </div>
                        <div
                          style={{
                            width: "100%",
                            height: "6px",
                            background: "rgba(128, 128, 128, 0.2)",
                            borderRadius: "3px",
                            overflow: "hidden",
                          }}
                        >
                          <div
                            style={{
                              width: `${project.progress}%`,
                              height: "100%",
                              background: `linear-gradient(90deg, ${statusColor.text}, ${statusColor.text}80)`,
                              borderRadius: "3px",
                              transition: "width 0.5s ease",
                            }}
                          ></div>
                        </div>
                      </div>

                      {/* Stats - Original Links Style */}
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          fontSize: "12px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "1.5rem",
                          }}
                        >
                          <span
                            style={{
                              color: "#888888",
                              display: "flex",
                              alignItems: "center",
                              gap: "0.5rem",
                            }}
                          >
                            <svg
                              style={{ width: "14px", height: "14px" }}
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
                            {project.tasks?.completed || 0}/
                            {project.tasks?.total || 0} tasks
                          </span>
                          <span
                            style={{
                              color: "#888888",
                              display: "flex",
                              alignItems: "center",
                              gap: "0.5rem",
                            }}
                          >
                            <svg
                              style={{ width: "14px", height: "14px" }}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9A2.5 2.5 0 1121 5.5a2.5 2.5 0 01-2.5 2.5z"
                              />
                            </svg>
                            {project.members || 1} members
                          </span>
                        </div>
                        <span
                          style={{
                            color: "#b0b0b0",
                            fontFamily: "monospace",
                            fontSize: "11px",
                          }}
                        >
                          {project.dueDate
                            ? new Date(project.dueDate).toLocaleDateString()
                            : "No deadline"}
                        </span>
                      </div>

                      {/* View Project Link - Original Style */}
                      <div
                        style={{
                          marginTop: "1.5rem",
                          paddingTop: "1rem",
                          borderTop: "1px solid rgba(128, 128, 128, 0.2)",
                          display: "flex",
                          justifyContent: "flex-end",
                        }}
                      >
                        <button
                          style={{
                            background: "transparent",
                            border: "none",
                            color: statusColor.text,
                            fontSize: "12px",
                            fontFamily: "Orbitron, sans-serif",
                            fontWeight: "500",
                            cursor: "pointer",
                            transition: "all 0.3s ease",
                            textTransform: "uppercase",
                            letterSpacing: "0.5px",
                            display: "flex",
                            alignItems: "center",
                            gap: "0.5rem",
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.gap = "1rem";
                            e.currentTarget.style.textShadow = `0 0 10px ${statusColor.text}`;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.gap = "0.5rem";
                            e.currentTarget.style.textShadow = "none";
                          }}
                        >
                          <span>View Project</span>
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
                              d="M17 8l4 4m0 0l-4 4m4-4H3"
                            />
                          </svg>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Footer */}
          <div
            style={{
              marginTop: "3rem",
              textAlign: "center",
              color: "#606060",
              fontSize: "12px",
              padding: "1rem",
            }}
          >
            <p style={{ marginBottom: "0.5rem", letterSpacing: "1px" }}>
              TASKFLOW AI © 2024 • NEURAL PROJECT MANAGEMENT SYSTEM
            </p>
            <p style={{ color: "#505050", fontSize: "11px" }}>
              Connected projects: {projects.length} • Last updated:{" "}
              {new Date().toLocaleTimeString()}
            </p>
          </div>
        </div>

        {/* Floating Particles - GRAY ONLY */}
        {[...Array(50)].map((_, i) => (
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
              animation: `float ${Math.random() * 6 + 3}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 3}s`,
              pointerEvents: "none",
              opacity: Math.random() * 0.2 + 0.05,
              filter: "blur(1px)",
            }}
          ></div>
        ))}

        {/* New Project Modal - Original Style Modified for Dark Theme */}
        {showNewProjectModal && (
          <div
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: "rgba(0, 0, 0, 0.85)",
              backdropFilter: "blur(10px)",
              zIndex: 100,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "2rem",
              animation: "fadeInUp 0.3s ease-out",
            }}
          >
            <div
              style={{
                background: "rgba(25, 25, 25, 0.95)",
                border: "2px solid rgba(128, 128, 128, 0.3)",
                borderRadius: "20px",
                width: "100%",
                maxWidth: "500px",
                padding: "2.5rem",
                boxShadow:
                  "0 40px 80px rgba(0, 0, 0, 0.6), 0 0 40px rgba(255, 255, 255, 0.1)",
                position: "relative",
                overflow: "hidden",
              }}
            >
              {/* Modal Glow Effect */}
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

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "2rem",
                }}
              >
                <h2
                  style={{
                    fontSize: "24px",
                    fontFamily: "Orbitron, sans-serif",
                    fontWeight: "600",
                    color: "#ffffff",
                    textTransform: "uppercase",
                    letterSpacing: "2px",
                  }}
                >
                  CREATE NEW PROJECT
                </h2>
                <button
                  onClick={() => setShowNewProjectModal(false)}
                  style={{
                    width: "40px",
                    height: "40px",
                    borderRadius: "50%",
                    background: "rgba(128, 128, 128, 0.2)",
                    border: "1px solid rgba(128, 128, 128, 0.3)",
                    color: "#b0b0b0",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background =
                      "rgba(128, 128, 128, 0.3)";
                    e.currentTarget.style.boxShadow =
                      "0 0 20px rgba(255, 255, 255, 0.1)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background =
                      "rgba(128, 128, 128, 0.2)";
                    e.currentTarget.style.boxShadow = "none";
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
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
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
                  PROJECT NAME
                </label>
                <input
                  type="text"
                  value={newProject.name}
                  onChange={(e) =>
                    setNewProject({ ...newProject, name: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: "1rem 1.5rem",
                    background: "rgba(10, 10, 10, 0.8)",
                    border: "1px solid rgba(128, 128, 128, 0.3)",
                    borderRadius: "12px",
                    color: "#ffffff",
                    fontSize: "16px",
                    outline: "none",
                    transition: "all 0.3s ease",
                    fontFamily: "monospace",
                  }}
                  placeholder="Enter project name"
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
                  DESCRIPTION
                </label>
                <textarea
                  value={newProject.description}
                  onChange={(e) =>
                    setNewProject({
                      ...newProject,
                      description: e.target.value,
                    })
                  }
                  rows="3"
                  style={{
                    width: "100%",
                    padding: "1rem 1.5rem",
                    background: "rgba(10, 10, 10, 0.8)",
                    border: "1px solid rgba(128, 128, 128, 0.3)",
                    borderRadius: "12px",
                    color: "#ffffff",
                    fontSize: "16px",
                    outline: "none",
                    transition: "all 0.3s ease",
                    fontFamily: "monospace",
                    resize: "vertical",
                  }}
                  placeholder="Describe your project"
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
              </div>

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
                  DUE DATE (OPTIONAL)
                </label>
                <input
                  type="date"
                  value={newProject.dueDate}
                  onChange={(e) =>
                    setNewProject({ ...newProject, dueDate: e.target.value })
                  }
                  style={{
                    width: "100%",
                    padding: "1rem 1.5rem",
                    background: "rgba(10, 10, 10, 0.8)",
                    border: "1px solid rgba(128, 128, 128, 0.3)",
                    borderRadius: "12px",
                    color: "#ffffff",
                    fontSize: "16px",
                    outline: "none",
                    transition: "all 0.3s ease",
                    fontFamily: "monospace",
                  }}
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
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "1rem",
                }}
              >
                <button
                  onClick={() => setShowNewProjectModal(false)}
                  style={{
                    padding: "0.75rem 1.5rem",
                    background: "transparent",
                    border: "1px solid rgba(128, 128, 128, 0.3)",
                    borderRadius: "12px",
                    color: "#b0b0b0",
                    fontSize: "14px",
                    fontFamily: "Orbitron, sans-serif",
                    fontWeight: "500",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background =
                      "rgba(128, 128, 128, 0.2)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                  }}
                >
                  CANCEL
                </button>
                <button
                  onClick={handleCreateProject}
                  style={{
                    padding: "0.75rem 1.5rem",
                    background: "linear-gradient(135deg, #b0b0b0, #808080)",
                    border: "none",
                    borderRadius: "12px",
                    color: "#000000",
                    fontSize: "14px",
                    fontFamily: "Orbitron, sans-serif",
                    fontWeight: "600",
                    cursor: "pointer",
                    transition: "all 0.3s ease",
                    textTransform: "uppercase",
                    letterSpacing: "0.5px",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = "translateY(-2px)";
                    e.currentTarget.style.boxShadow =
                      "0 10px 30px rgba(255, 255, 255, 0.2)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "none";
                  }}
                >
                  CREATE PROJECT
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
