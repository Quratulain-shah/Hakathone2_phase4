import React, { useState, useEffect, useRef } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { useAuth } from "@/contexts/AuthContext";
import { authService } from "@/services/auth";
import ChatErrorBoundary from "@/components/ChatErrorBoundary";

export default function Chat() {
  // Auth and routing
  const { user, isAuthenticated, loading } = useAuth();
  const router = useRouter();
  const [conversationId, setConversationId] = useState(null);

  // Chat state
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState(null);
  const [hologramProgress, setHologramProgress] = useState(0);
  const [scanPosition, setScanPosition] = useState(0);
  const [particles, setParticles] = useState([]);
  const [attachedFile, setAttachedFile] = useState(null);

  // Interactive Task Form State
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    priority: "medium",
    category: "",
    due_date: ""
  });

  const messagesEndRef = useRef(null);
  const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  // Initialize animations
  useEffect(() => {
    if (typeof window !== "undefined") {
      // Hologram progress animation
      const progressInterval = setInterval(() => {
        setHologramProgress((prev) => (prev + 1) % 100);
      }, 100);

      // Scan line animation
      const scanInterval = setInterval(() => {
        setScanPosition((prev) => (prev + 2) % 100);
      }, 50);

      // Generate floating particles
      const newParticles = Array.from({ length: 30 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 3 + 1,
        speed: Math.random() * 2 + 1,
      }));
      setParticles(newParticles);

      return () => {
        clearInterval(progressInterval);
        clearInterval(scanInterval);
      };
    }
  }, []);

  // Load conversation history from backend
  const loadConversationHistory = async (convId) => {
    if (!convId || !user || !user.id) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/${user.id}/chat/history?conversation_id=${convId}&limit=50`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authService.getAccessToken()}`,
          },
        }
      );

      if (!response.ok) {
        if (response.status === 401) {
          // Token expired, try refresh
          try {
            await authService.refreshAccessToken();
            // Retry request
            const retryResponse = await fetch(
              `${API_BASE_URL}/api/${user.id}/chat/history?conversation_id=${convId}&limit=50`,
              {
                method: "GET",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${authService.getAccessToken()}`,
                },
              }
            );

            if (!retryResponse.ok) {
              throw new Error('Retry failed');
            }

            const data = await retryResponse.json();
            processHistoryData(data, convId);
            return;
          } catch (refreshError) {
            console.warn('Token refresh failed, redirecting to login');
            authService.clearTokens();
            router.push('/login');
            return;
          }
        }

        console.warn("Failed to load conversation history, starting new conversation");
        // Clear invalid conversation from localStorage
        localStorage.removeItem("taskflow_current_conversation");
        setConversationId(null);
        return;
      }

      const data = await response.json();
      processHistoryData(data, convId);
    } catch (error) {
      console.error("Error loading history:", error);
    }
  };

  // Helper function to process history data
  const processHistoryData = (data, convId) => {
    // Check if conversation was reset (empty messages with new conv_id)
    if (data.messages && data.messages.length === 0 && data.conversation_id !== convId) {
      console.log("Conversation not found, starting fresh");
      localStorage.setItem("taskflow_current_conversation", data.conversation_id.toString());
      setConversationId(data.conversation_id);
      return;
    }

    // Transform backend format to our format
    const formattedMessages = data.messages.map((msg) => ({
      id: msg.id,
      content: msg.content,
      timestamp: msg.created_at,
      sentTime: msg.created_at,
      sender: msg.role === "user" ? "user" : "ai",
      direction: msg.role === "user" ? "outgoing" : "incoming",
      position: "single",
      type: "text",
    }));

    setMessages(formattedMessages);
  };

  // Auth protection - redirect to login if not authenticated
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push("/login");
    }
  }, [loading, isAuthenticated, router]);

  // Load conversation history on mount or restore from localStorage
  useEffect(() => {
    if (!user) return;

    // Try to restore conversation from localStorage
    const savedConvId = localStorage.getItem("taskflow_current_conversation");

    if (savedConvId) {
      setConversationId(parseInt(savedConvId));
      loadConversationHistory(parseInt(savedConvId));
    } else {
      // Show welcome message only for new conversations
      setMessages([
        {
          id: "welcome-message",
          content:
            "Hello! I'm your TaskFlow AI Assistant. I can help you create, manage, and organize your tasks using natural language. Try typing 'Add a new task' or 'Show my pending tasks'!",
          timestamp: new Date().toISOString(),
          sentTime: new Date().toISOString(),
          sender: "ai",
          direction: "incoming",
          position: "single",
          type: "welcome",
        },
      ]);
    }
  }, [user]);

  // Save conversation ID to localStorage when it changes
  useEffect(() => {
    if (conversationId) {
      localStorage.setItem(
        "taskflow_current_conversation",
        conversationId.toString()
      );
    }
  }, [conversationId]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Show loading while auth initializes
  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background:
            "linear-gradient(135deg, #0a0a0a 0%, #111111 50%, #0a0a0a 100%)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              width: "50px",
              height: "50px",
              border: "3px solid rgba(176, 176, 176, 0.3)",
              borderTopColor: "#b0b0b0",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
              margin: "0 auto 20px",
            }}
          ></div>
          <p style={{ color: "#888888", fontFamily: "monospace" }}>
            Loading neural interface...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null; // Will redirect to login
  }

  // Handle back button - clear conversation and show welcome
  const handleBackToConversations = () => {
    localStorage.removeItem("taskflow_current_conversation");
    setConversationId(null);
    setMessages([
      {
        id: "welcome-message",
        content:
          "Hello! I'm your TaskFlow AI Assistant. I can help you create, manage, and organize your tasks using natural language. Try typing 'Add a new task' or 'Show my pending tasks'!",
        timestamp: new Date().toISOString(),
        sentTime: new Date().toISOString(),
        sender: "ai",
        direction: "incoming",
        position: "single",
        type: "welcome",
      },
    ]);
  };

  // Copy message to clipboard
  const handleCopyMessage = async (messageText, messageId) => {
    try {
      await navigator.clipboard.writeText(messageText);
      setCopiedMessageId(messageId);
      setTimeout(() => setCopiedMessageId(null), 2000);
    } catch (error) {
      console.error("Failed to copy message:", error);
    }
  };

  // Regenerate AI response
  const handleRegenerateResponse = async (originalMessage) => {
    if (isLoading) return;

    // Remove the last AI message
    setMessages((prev) => prev.slice(0, -1));
    setIsTyping(true);

    // Simulate AI thinking
    setTimeout(async () => {
      await handleSend(originalMessage, true);
    }, 1000);
  };

  // Handle quick reply button click
  const handleQuickReply = (replyText) => {
    handleQuickTask(replyText);
  };

  // Handle file attachment
  const handleAttachmentChange = (files) => {
    if (files && files.length > 0) {
      const file = files[0];
      setAttachedFile(file);

      const fileMessage = {
        id: `file-${Date.now()}`,
        content: `📎 Attached: ${file.name} (${(file.size / 1024).toFixed(2)} KB)`,
        timestamp: new Date().toISOString(),
        sentTime: new Date().toISOString(),
        sender: "user",
        direction: "outgoing",
        position: "single",
        type: "file",
        fileName: file.name,
        fileSize: file.size,
      };

      setMessages((prev) => [...prev, fileMessage]);

      setTimeout(() => {
        handleSend(
          `I've attached a file: ${file.name}. What would you like me to do with it?`
        );
        setAttachedFile(null);
      }, 500);
    }
  };

  // Task Form Handlers
  const handleTaskInputChange = (field, value) => {
    setTaskForm(prev => ({ ...prev, [field]: value }));
  };

  const handlePrioritySelect = (priority) => {
    setTaskForm(prev => ({ ...prev, priority }));
  };

  const handleCreateTask = async () => {
    if (!taskForm.title.trim() || !user || !user.id) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/${user.id}/tasks`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${authService.getAccessToken()}`,
        },
        body: JSON.stringify({
          title: taskForm.title,
          description: taskForm.description,
          priority: taskForm.priority,
          category: taskForm.category,
          due_date: taskForm.due_date
        })
      });

      if (!response.ok) {
        if (response.status === 401) {
          // Token expired, try refresh
          try {
            await authService.refreshAccessToken();
            // Retry request
            const retryResponse = await fetch(`${API_BASE_URL}/api/${user.id}/tasks`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${authService.getAccessToken()}`,
              },
              body: JSON.stringify({
                title: taskForm.title,
                description: taskForm.description,
                priority: taskForm.priority,
                category: taskForm.category,
                due_date: taskForm.due_date
              })
            });

            if (!retryResponse.ok) {
              throw new Error('Retry failed');
            }

            const task = await retryResponse.json();
            showTaskSuccess(task);
            return;
          } catch (refreshError) {
            console.warn('Token refresh failed, redirecting to login');
            authService.clearTokens();
            router.push('/login');
            return;
          }
        }
        throw new Error("Failed to create task");
      }

      const task = await response.json();
      showTaskSuccess(task);

    } catch (error) {
      console.error("Error creating task:", error);
      const errorMsg = {
        id: `error-${Date.now()}`,
        content: `❌ Failed to create task: ${error.message}`,
        timestamp: new Date().toISOString(),
        sentTime: new Date().toISOString(),
        sender: "system",
        direction: "incoming",
        position: "single",
        type: "error"
      };
      setMessages(prev => [...prev, errorMsg]);
    }
  };

  // Helper function for task success
  const showTaskSuccess = (task) => {
    const successMessage = {
      id: `task-${Date.now()}`,
      content: `✅ Task "${task.title}" created successfully with ${task.priority} priority!`,
      timestamp: new Date().toISOString(),
      sentTime: new Date().toISOString(),
      sender: "ai",
      direction: "incoming",
      position: "single",
      type: "task_created",
      task: task
    };
    setMessages(prev => [...prev, successMessage]);

    // Notify dashboard that a task was created (for cross-page communication)
    localStorage.setItem('taskflow_task_created', JSON.stringify({
      taskId: task.id,
      timestamp: new Date().toISOString()
    }));
    window.dispatchEvent(new Event('taskflow_task_created'));

    // Reset form
    setTaskForm({ title: "", description: "", priority: "medium", category: "", due_date: "" });
    setShowTaskForm(false);
  };

  const handleQuickTask = (cmd) => {
    if (cmd.startsWith("Add task:")) {
      const title = cmd.replace("Add task:", "").trim();
      setTaskForm(prev => ({ ...prev, title }));
      setShowTaskForm(true);
    } else {
      handleSend(cmd);
    }
  };

  // Handle send message
  const handleSend = async (message, isRegenerate = false) => {
    if (!message.trim() || isLoading) return;

    const currentInput = message;

    // Add user message (only if not regenerating)
    if (!isRegenerate) {
      const userMessage = {
        id: `user-${Date.now()}`,
        content: currentInput,
        timestamp: new Date().toISOString(),
        sentTime: new Date().toISOString(),
        sender: "user",
        direction: "outgoing",
        position: "single",
        type: "text",
      };
      setMessages((prev) => [...prev, userMessage]);
      setInputMessage("");
    }

    setIsLoading(true);
    setIsTyping(true);

    try {
      // Call backend API
      const response = await fetch(`${API_BASE_URL}/api/${user.id}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authService.getAccessToken()}`,
        },
        body: JSON.stringify({
          message: currentInput,
          modality: "text",
          conversation_id: conversationId,
          metadata: {},
        }),
      });

      if (!response.ok) {
        if (response.status === 401) {
          // Token expired, try refresh
          try {
            await authService.refreshAccessToken();
            // Retry request
            const retryResponse = await fetch(`${API_BASE_URL}/api/${user.id}/chat`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${authService.getAccessToken()}`,
              },
              body: JSON.stringify({
                message: currentInput,
                modality: "text",
                conversation_id: conversationId,
                metadata: {},
              }),
            });

            if (!retryResponse.ok) {
              throw new Error('Retry failed');
            }

            const data = await retryResponse.json();
            showBotMessage(data, currentInput);
            return;
          } catch (refreshError) {
            console.warn('Token refresh failed, redirecting to login');
            authService.clearTokens();
            router.push('/login');
            throw new Error('Session expired. Please log in again.');
          }
        }
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.detail || `HTTP error! status: ${response.status}`
        );
      }

      const data = await response.json();
      showBotMessage(data, currentInput);
    } catch (error) {
      console.error("Error:", error);
      const errorMessage = {
        id: `error-${Date.now()}`,
        content:
          error.message ||
          "Sorry, I encountered an error. Please make sure the backend server is running.",
        timestamp: new Date().toISOString(),
        sentTime: new Date().toISOString(),
        sender: "system",
        direction: "incoming",
        position: "single",
        type: "error",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      setIsTyping(false);
    }
  };

  // Helper function to show bot message
  const showBotMessage = (data, userInput) => {
    const botMessage = {
      id: data.metadata?.message_id || `ai-${Date.now()}`,
      content: data.response,
      timestamp: new Date().toISOString(),
      sentTime: new Date().toISOString(),
      sender: "ai",
      direction: "incoming",
      position: "single",
      type: "response",
      userMessage: userInput,
      metadata: data.metadata,
      tasksAffected: data.tasks_affected || [],
    };

    setMessages((prev) => [...prev, botMessage]);

    if (data.conversation_id && !conversationId) {
      setConversationId(data.conversation_id);
    }
  };

  // Handle key press for Enter to send
  const handleKeyPress = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend(inputMessage);
    }
  };

  return (
    <ChatErrorBoundary>
      <>
        <Head>
          <title>Neural Chat - TaskFlow AI</title>
          <meta
            name="description"
            content="TaskFlow AI Neural Chat Interface"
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
          @keyframes spin {
            0% {
              transform: rotate(0deg);
            }
            100% {
              transform: rotate(360deg);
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
            0%,
            100% {
              opacity: 1;
            }
            50% {
              opacity: 0.7;
            }
          }

          @keyframes glow {
            0%,
            100% {
              box-shadow: 0 0 20px rgba(79, 70, 229, 0.3);
            }
            50% {
              box-shadow: 0 0 40px rgba(79, 70, 229, 0.6);
            }
          }

          @keyframes float {
            0%,
            100% {
              transform: translateY(0px);
            }
            50% {
              transform: translateY(-10px);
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

          @keyframes matrixRain {
            0% {
              transform: translateY(-100px);
            }
            100% {
              transform: translateY(100vh);
            }
          }

          .animate-fadeInUp {
            animation: fadeInUp 0.6s ease-out;
          }

          .animate-fadeInDown {
            animation: fadeInDown 0.6s ease-out;
          }

          .animate-fadeInLeft {
            animation: fadeInLeft 0.6s ease-out;
          }

          .animate-fadeInRight {
            animation: fadeInRight 0.6s ease-out;
          }

          .terminal-scroll::-webkit-scrollbar {
            width: 6px;
          }

          .terminal-scroll::-webkit-scrollbar-track {
            background: rgba(0, 0, 0, 0.3);
            border-radius: 3px;
          }

          .terminal-scroll::-webkit-scrollbar-thumb {
            background: linear-gradient(to bottom, #b0b0b0, #808080);
            border-radius: 3px;
          }
        `}</style>

        {/* Main Container */}
        <div
          style={{
            minHeight: "100vh",
            background:
              "linear-gradient(135deg, #0a0a0a 0%, #111111 50%, #0a0a0a 100%)",
            color: "#ffffff",
            fontFamily: "Inter, sans-serif",
            marginLeft: "50px",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Matrix Rain Effect */}
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              style={{
                position: "fixed",
                top: "-100px",
                left: `${Math.random() * 100}%`,
                width: "1px",
                height: `${Math.random() * 100 + 50}px`,
                background:
                  "linear-gradient(to bottom, transparent, rgba(255, 255, 255, 0.05), transparent)",
                animation: `matrixRain ${
                  Math.random() * 3 + 1
                }s linear infinite`,
                animationDelay: `${Math.random() * 2}s`,
                opacity: Math.random() * 0.1 + 0.05,
                filter: "blur(1px)",
                pointerEvents: "none",
                zIndex: 0,
              }}
            ></div>
          ))}

          {/* Floating Particles */}
          {particles.map((particle) => (
            <div
              key={particle.id}
              style={{
                position: "fixed",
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
                  particle.speed * 2 + 2
                }s ease-in-out infinite`,
                animationDelay: `${Math.random() * 2}s`,
                pointerEvents: "none",
                opacity: Math.random() * 0.1 + 0.05,
                filter: "blur(1px)",
                zIndex: 0,
              }}
            ></div>
          ))}

          {/* Header */}
          <div
            style={{
              background: "#111111",
              borderBottom: "1px solid rgba(128, 128, 128, 0.3)",
              padding: "1.5rem 2rem",
              position: "sticky",
              top: 0,
              zIndex: 10,
            }}
          >
            <div className="animate-fadeInDown">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: "0.5rem",
                }}
              >
                <div
                  style={{ display: "flex", alignItems: "center", gap: "1rem" }}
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
                      animation: "pulse 2s infinite",
                      cursor: "pointer",
                    }}
                    onClick={handleBackToConversations}
                  >
                    <svg
                      style={{ width: "20px", height: "20px", color: "white" }}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M11 15l-3-3m0 0l3-3m-3 3h8M3 12a9 9 0 1118 0 9 9 0 01-18 0z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h1
                      style={{
                        fontFamily: "Orbitron, sans-serif",
                        fontSize: "32px",
                        fontWeight: "700",
                        background:
                          "linear-gradient(135deg, #ffffff, #b0b0b0, #808080)",
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        backgroundClip: "text",
                        letterSpacing: "1px",
                      }}
                    >
                      TASKFLOW AI ASSISTANT
                    </h1>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "1rem",
                        marginTop: "0.25rem",
                      }}
                    >
                      <p
                        style={{
                          color: "#888888",
                          fontSize: "14px",
                          fontFamily: "monospace",
                        }}
                      >
                        {conversationId
                          ? `Session: ${conversationId}`
                          : "New Session"}
                      </p>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        <div
                          style={{
                            width: "8px",
                            height: "8px",
                            background: "#10b981",
                            borderRadius: "50%",
                            animation: "pulse 2s infinite",
                          }}
                        ></div>
                        <span
                          style={{
                            color: "#10b981",
                            fontSize: "12px",
                            fontFamily: "monospace",
                          }}
                        >
                          ONLINE
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                  }}
                >
                  {[
                    { label: "AI", value: "Groq", color: "#4f46e5" },
                    { label: "MODEL", value: "Llama", color: "#f59e0b" },
                    { label: "LATENCY", value: "42ms", color: "#10b981" },
                  ].map((stat, index) => (
                    <div
                      key={index}
                      style={{
                        padding: "0.5rem 1rem",
                        background: "rgba(25, 25, 25, 0.8)",
                        border: "1px solid rgba(128, 128, 128, 0.3)",
                        borderRadius: "8px",
                      }}
                    >
                      <div
                        style={{
                          color: "#888888",
                          fontSize: "10px",
                          fontFamily: "Orbitron, sans-serif",
                          textTransform: "uppercase",
                          letterSpacing: "1px",
                        }}
                      >
                        {stat.label}
                      </div>
                      <div
                        style={{
                          color: stat.color,
                          fontSize: "12px",
                          fontFamily: "monospace",
                          fontWeight: "600",
                        }}
                      >
                        {stat.value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Main Chat Area */}
          <div
            style={{
              display: "flex",
              height: "calc(100vh - 120px)",
              position: "relative",
            }}
          >
            {/* Left Panel - Chat Messages */}
            <div
              style={{
                flex: 1,
                display: "flex",
                flexDirection: "column",
                padding: "2rem",
                position: "relative",
              }}
            >
              {/* Neural Network Status */}
              <div
                style={{
                  background: "#1a1a1a",
                  border: "1px solid rgba(128, 128, 128, 0.3)",
                  borderRadius: "12px",
                  padding: "1rem 1.5rem",
                  marginBottom: "1.5rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  animation: "fadeInUp 0.6s ease-out",
                }}
              >
                <div
                  style={{ display: "flex", alignItems: "center", gap: "12px" }}
                >
                  <div
                    style={{
                      width: "40px",
                      height: "40px",
                      background: "linear-gradient(135deg, #4f46e5, #8b5cf6)",
                      borderRadius: "8px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <svg
                      style={{ width: "20px", height: "20px", color: "white" }}
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 10V3L4 14h7v7l9-11h-7z"
                      />
                    </svg>
                  </div>
                  <div>
                    <div
                      style={{
                        color: "#ffffff",
                        fontSize: "14px",
                        fontFamily: "Orbitron, sans-serif",
                        letterSpacing: "1px",
                      }}
                    >
                      NEURAL PROCESSING ACTIVE
                    </div>
                    <div
                      style={{
                        color: "#888888",
                        fontSize: "12px",
                        fontFamily: "monospace",
                      }}
                    >
                      TaskFlow AI v2.4.1 • Real-time response • Powered by Groq
                    </div>
                  </div>
                </div>
                <div
                  style={{
                    width: "120px",
                    height: "8px",
                    background: "rgba(128, 128, 128, 0.2)",
                    borderRadius: "4px",
                    overflow: "hidden",
                    position: "relative",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      height: "100%",
                      width: `${hologramProgress}%`,
                      background: "linear-gradient(90deg, #4f46e5, #8b5cf6)",
                      borderRadius: "4px",
                      transition: "width 0.1s ease",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background:
                          "linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent)",
                        animation: "shine 2s infinite",
                      }}
                    ></div>
                  </div>
                </div>
              </div>

              {/* Messages Container */}
              <div
                style={{
                  flex: 1,
                  overflowY: "auto",
                  padding: "1rem",
                  background: "#0a0a0a",
                  border: "1px solid rgba(128, 128, 128, 0.3)",
                  borderRadius: "12px",
                  marginBottom: "1.5rem",
                  position: "relative",
                }}
                className="terminal-scroll"
              >

                {/* Interactive Task Form */}
                {showTaskForm && (
                  <div
                    style={{
                      background: "rgba(79, 70, 229, 0.1)",
                      border: "1px solid rgba(79, 70, 229, 0.4)",
                      borderRadius: "12px",
                      padding: "1.5rem",
                      marginBottom: "1.5rem",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "1rem",
                      }}
                    >
                      <h3
                        style={{
                          color: "#4f46e5",
                          fontFamily: "Orbitron, sans-serif",
                          fontSize: "14px",
                          fontWeight: "600",
                          letterSpacing: "1px",
                        }}
                      >
                        CREATE NEW TASK
                      </h3>
                      <button
                        onClick={() => setShowTaskForm(false)}
                        style={{
                          background: "transparent",
                          border: "none",
                          color: "#888888",
                          fontSize: "20px",
                          cursor: "pointer",
                        }}
                      >
                        ×
                      </button>
                    </div>

                    {/* Task Title */}
                    <div style={{ marginBottom: "1rem" }}>
                      <label
                        style={{
                          display: "block",
                          color: "#888888",
                          fontSize: "11px",
                          fontFamily: "monospace",
                          marginBottom: "0.5rem",
                        }}
                      >
                        TASK TITLE *
                      </label>
                      <input
                        type="text"
                        value={taskForm.title}
                        onChange={(e) => handleTaskInputChange("title", e.target.value)}
                        placeholder="Enter task title..."
                        style={{
                          width: "100%",
                          background: "#1a1a1a",
                          border: "1px solid rgba(128, 128, 128, 0.3)",
                          borderRadius: "8px",
                          padding: "0.75rem 1rem",
                          color: "#ffffff",
                          fontSize: "14px",
                          outline: "none",
                        }}
                      />
                    </div>

                    {/* Task Description */}
                    <div style={{ marginBottom: "1rem" }}>
                      <label
                        style={{
                          display: "block",
                          color: "#888888",
                          fontSize: "11px",
                          fontFamily: "monospace",
                          marginBottom: "0.5rem",
                        }}
                      >
                        DESCRIPTION
                      </label>
                      <textarea
                        value={taskForm.description}
                        onChange={(e) => handleTaskInputChange("description", e.target.value)}
                        placeholder="Optional description..."
                        rows={2}
                        style={{
                          width: "100%",
                          background: "#1a1a1a",
                          border: "1px solid rgba(128, 128, 128, 0.3)",
                          borderRadius: "8px",
                          padding: "0.75rem 1rem",
                          color: "#ffffff",
                          fontSize: "14px",
                          resize: "none",
                          outline: "none",
                        }}
                      />
                    </div>

                    {/* Priority Selection - Tickable Options */}
                    <div style={{ marginBottom: "1rem" }}>
                      <label
                        style={{
                          display: "block",
                          color: "#888888",
                          fontSize: "11px",
                          fontFamily: "monospace",
                          marginBottom: "0.5rem",
                        }}
                      >
                        PRIORITY
                      </label>
                      <div
                        style={{
                          display: "flex",
                          gap: "0.5rem",
                        }}
                      >
                        {["high", "medium", "low"].map((p) => (
                          <button
                            key={p}
                            onClick={() => handlePrioritySelect(p)}
                            style={{
                              flex: 1,
                              padding: "0.75rem",
                              background:
                                taskForm.priority === p
                                  ? p === "high"
                                    ? "rgba(239, 68, 68, 0.3)"
                                    : p === "medium"
                                    ? "rgba(245, 158, 11, 0.3)"
                                    : "rgba(34, 197, 94, 0.3)"
                                  : "rgba(128, 128, 128, 0.1)",
                              border:
                                taskForm.priority === p
                                  ? `1px solid ${
                                      p === "high"
                                        ? "#ef4444"
                                        : p === "medium"
                                        ? "#f59e0b"
                                        : "#22c55e"
                                    }`
                                  : "1px solid rgba(128, 128, 128, 0.3)",
                              borderRadius: "8px",
                              color: "#ffffff",
                              fontSize: "12px",
                              fontFamily: "monospace",
                              cursor: "pointer",
                              textTransform: "uppercase",
                              transition: "all 0.3s ease",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              gap: "0.5rem",
                            }}
                          >
                            {taskForm.priority === p && (
                              <svg
                                style={{ width: "14px", height: "14px", color: "inherit" }}
                                fill="currentColor"
                                viewBox="0 0 20 20"
                              >
                                <path
                                  fillRule="evenodd"
                                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            )}
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Category Input */}
                    <div style={{ marginBottom: "1rem" }}>
                      <label
                        style={{
                          display: "block",
                          color: "#888888",
                          fontSize: "11px",
                          fontFamily: "monospace",
                          marginBottom: "0.5rem",
                        }}
                      >
                        CATEGORY
                      </label>
                      <input
                        type="text"
                        value={taskForm.category}
                        onChange={(e) => handleTaskInputChange("category", e.target.value)}
                        placeholder="e.g., Work, Personal, Shopping..."
                        style={{
                          width: "100%",
                          background: "#1a1a1a",
                          border: "1px solid rgba(128, 128, 128, 0.3)",
                          borderRadius: "8px",
                          padding: "0.75rem 1rem",
                          color: "#ffffff",
                          fontSize: "14px",
                          outline: "none",
                        }}
                      />
                    </div>

                    {/* Due Date */}
                    <div style={{ marginBottom: "1rem" }}>
                      <label
                        style={{
                          display: "block",
                          color: "#888888",
                          fontSize: "11px",
                          fontFamily: "monospace",
                          marginBottom: "0.5rem",
                        }}
                      >
                        DUE DATE
                      </label>
                      <input
                        type="date"
                        value={taskForm.due_date}
                        onChange={(e) => handleTaskInputChange("due_date", e.target.value)}
                        style={{
                          width: "100%",
                          background: "#1a1a1a",
                          border: "1px solid rgba(128, 128, 128, 0.3)",
                          borderRadius: "8px",
                          padding: "0.75rem 1rem",
                          color: "#ffffff",
                          fontSize: "14px",
                          outline: "none",
                        }}
                      />
                    </div>

                    {/* Create Button */}
                    <button
                      onClick={handleCreateTask}
                      disabled={!taskForm.title.trim()}
                      style={{
                        width: "100%",
                        padding: "1rem",
                        background: taskForm.title.trim()
                          ? "linear-gradient(135deg, #4f46e5, #8b5cf6)"
                          : "rgba(128, 128, 128, 0.2)",
                        border: "none",
                        borderRadius: "8px",
                        color: taskForm.title.trim() ? "#ffffff" : "#666666",
                        fontSize: "12px",
                        fontFamily: "Orbitron, sans-serif",
                        fontWeight: "600",
                        letterSpacing: "1px",
                        cursor: taskForm.title.trim() ? "pointer" : "not-allowed",
                        transition: "all 0.3s ease",
                      }}
                    >
                      {taskForm.title.trim() ? "CREATE TASK" : "ENTER TASK TITLE"}
                    </button>
                  </div>
                )}

                {/* Messages */}
                {messages.length === 0 ? (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      height: "100%",
                      color: "#888888",
                      fontFamily: "monospace",
                      fontSize: "14px",
                      textAlign: "center",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          marginBottom: "1rem",
                          color: "#4f46e5",
                          fontSize: "16px",
                        }}
                      >
                        NEURAL INTERFACE READY
                      </div>
                      <div>Awaiting user input...</div>
                    </div>
                  </div>
                ) : (
                  <div style={{ padding: "1rem" }}>
                    {messages.map((message, index) => (
                      <div
                        key={message.id}
                        style={{
                          marginBottom: "1.5rem",
                          animation:
                            message.direction === "outgoing"
                              ? "fadeInRight 0.6s ease-out"
                              : "fadeInLeft 0.6s ease-out",
                        }}
                      >
                        {/* Message Header */}
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                            marginBottom: "0.5rem",
                          }}
                        >
                          <div
                            style={{
                              width: "32px",
                              height: "32px",
                              background:
                                message.direction === "outgoing"
                                  ? "linear-gradient(135deg, #b0b0b0, #808080)"
                                  : message.sender === "system"
                                  ? "linear-gradient(135deg, #ef4444, #dc2626)"
                                  : "linear-gradient(135deg, #4f46e5, #8b5cf6)",
                              borderRadius: "6px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                            }}
                          >
                            {message.direction === "outgoing" ? (
                              <svg
                                style={{
                                  width: "16px",
                                  height: "16px",
                                  color: "white",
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
                            ) : message.sender === "system" ? (
                              <svg
                                style={{
                                  width: "16px",
                                  height: "16px",
                                  color: "white",
                                }}
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.998-.833-2.732 0L4.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                                />
                              </svg>
                            ) : (
                              <svg
                                style={{
                                  width: "16px",
                                  height: "16px",
                                  color: "white",
                                }}
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                                />
                              </svg>
                            )}
                          </div>
                          <div style={{ flex: 1 }}>
                            <div
                              style={{
                                color:
                                  message.direction === "outgoing"
                                    ? "#b0b0b0"
                                    : message.sender === "system"
                                    ? "#ef4444"
                                    : "#4f46e5",
                                fontSize: "12px",
                                fontFamily: "Orbitron, sans-serif",
                                fontWeight: "600",
                                letterSpacing: "1px",
                              }}
                            >
                              {message.direction === "outgoing"
                                ? "USER"
                                : message.sender === "system"
                                ? "SYSTEM"
                                : "TASKFLOW AI"}
                            </div>
                            <div
                              style={{
                                color: "#888888",
                                fontSize: "11px",
                                fontFamily: "monospace",
                              }}
                            >
                              {new Date(message.timestamp).toLocaleTimeString(
                                [],
                                { hour: "2-digit", minute: "2-digit" }
                              )}
                            </div>
                          </div>
                          {message.direction === "incoming" &&
                            message.sender !== "system" && (
                              <div style={{ display: "flex", gap: "4px" }}>
                                <button
                                  onClick={() =>
                                    handleCopyMessage(
                                      message.content,
                                      message.id
                                    )
                                  }
                                  style={{
                                    background: "rgba(128, 128, 128, 0.1)",
                                    border:
                                      "1px solid rgba(128, 128, 128, 0.3)",
                                    borderRadius: "4px",
                                    padding: "4px",
                                    cursor: "pointer",
                                    transition: "all 0.3s ease",
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.background =
                                      "rgba(79, 70, 229, 0.2)";
                                    e.currentTarget.style.borderColor =
                                      "rgba(79, 70, 229, 0.5)";
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.background =
                                      "rgba(128, 128, 128, 0.1)";
                                    e.currentTarget.style.borderColor =
                                      "rgba(128, 128, 128, 0.3)";
                                  }}
                                >
                                  {copiedMessageId === message.id ? (
                                    <svg
                                      style={{
                                        width: "14px",
                                        height: "14px",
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
                                        d="M5 13l4 4L19 7"
                                      />
                                    </svg>
                                  ) : (
                                    <svg
                                      style={{
                                        width: "14px",
                                        height: "14px",
                                        color: "#888888",
                                      }}
                                      fill="none"
                                      stroke="currentColor"
                                      viewBox="0 0 24 24"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                                      />
                                    </svg>
                                  )}
                                </button>
                                <button
                                  onClick={() =>
                                    handleRegenerateResponse(
                                      message.userMessage
                                    )
                                  }
                                  style={{
                                    background: "rgba(128, 128, 128, 0.1)",
                                    border:
                                      "1px solid rgba(128, 128, 128, 0.3)",
                                    borderRadius: "4px",
                                    padding: "4px",
                                    cursor: "pointer",
                                    transition: "all 0.3s ease",
                                  }}
                                  onMouseEnter={(e) => {
                                    e.currentTarget.style.background =
                                      "rgba(245, 158, 11, 0.2)";
                                    e.currentTarget.style.borderColor =
                                      "rgba(245, 158, 11, 0.5)";
                                  }}
                                  onMouseLeave={(e) => {
                                    e.currentTarget.style.background =
                                      "rgba(128, 128, 128, 0.1)";
                                    e.currentTarget.style.borderColor =
                                      "rgba(128, 128, 128, 0.3)";
                                  }}
                                >
                                  <svg
                                    style={{
                                      width: "14px",
                                      height: "14px",
                                      color: "#888888",
                                    }}
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      strokeWidth={2}
                                      d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                    />
                                  </svg>
                                </button>
                              </div>
                            )}
                        </div>

                        {/* Message Content */}
                        <div
                          style={{
                            background:
                              message.direction === "outgoing"
                                ? "rgba(128, 128, 128, 0.1)"
                                : message.sender === "system"
                                ? "rgba(239, 68, 68, 0.1)"
                                : "rgba(79, 70, 229, 0.1)",
                            border: `1px solid ${
                              message.direction === "outgoing"
                                ? "rgba(128, 128, 128, 0.3)"
                                : message.sender === "system"
                                ? "rgba(239, 68, 68, 0.3)"
                                : "rgba(79, 70, 229, 0.3)"
                            }`,
                            borderRadius: "8px",
                            padding: "1rem",
                            color: "#ffffff",
                            fontSize: "14px",
                            lineHeight: "1.6",
                            whiteSpace: "pre-wrap",
                            fontFamily: "monospace",
                          }}
                        >
                          {message.content}
                          {/* Show tasks affected if available */}
                          {message.tasksAffected &&
                            message.tasksAffected.length > 0 && (
                              <div
                                style={{
                                  marginTop: "0.5rem",
                                  fontSize: "12px",
                                  color: "#10b981",
                                }}
                              >
                                ✓ Tasks affected:{" "}
                                {message.tasksAffected.join(", ")}
                              </div>
                            )}
                        </div>
                      </div>
                    ))}

                    {/* Typing Indicator */}
                    {isTyping && (
                      <div
                        style={{
                          animation: "fadeInLeft 0.6s ease-out",
                          marginBottom: "1.5rem",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                            marginBottom: "0.5rem",
                          }}
                        >
                          <div
                            style={{
                              width: "32px",
                              height: "32px",
                              background:
                                "linear-gradient(135deg, #4f46e5, #8b5cf6)",
                              borderRadius: "6px",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              flexShrink: 0,
                            }}
                          >
                            <svg
                              style={{
                                width: "16px",
                                height: "16px",
                                color: "white",
                              }}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                              />
                            </svg>
                          </div>
                          <div style={{ flex: 1 }}>
                            <div
                              style={{
                                color: "#4f46e5",
                                fontSize: "12px",
                                fontFamily: "Orbitron, sans-serif",
                                fontWeight: "600",
                                letterSpacing: "1px",
                              }}
                            >
                              TASKFLOW AI
                            </div>
                            <div
                              style={{
                                color: "#888888",
                                fontSize: "11px",
                                fontFamily: "monospace",
                              }}
                            >
                              Processing neural command...
                            </div>
                          </div>
                        </div>
                        <div
                          style={{
                            background: "rgba(79, 70, 229, 0.1)",
                            border: "1px solid rgba(79, 70, 229, 0.3)",
                            borderRadius: "8px",
                            padding: "1rem",
                            display: "flex",
                            alignItems: "center",
                            gap: "8px",
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              gap: "4px",
                            }}
                          >
                            {[1, 2, 3].map((dot) => (
                              <div
                                key={dot}
                                style={{
                                  width: "8px",
                                  height: "8px",
                                  background: "#4f46e5",
                                  borderRadius: "50%",
                                  animation: `pulse ${dot * 0.3}s infinite`,
                                }}
                              ></div>
                            ))}
                          </div>
                          <div
                            style={{
                              color: "#888888",
                              fontSize: "12px",
                              fontFamily: "monospace",
                            }}
                          >
                            Analyzing command...
                          </div>
                        </div>
                      </div>
                    )}

                    <div ref={messagesEndRef} />
                  </div>
                )}
              </div>

              {/* Quick Actions */}
              {messages.length <= 1 && (
                <div
                  style={{
                    animation: "fadeInUp 0.6s ease-out 0.5s both",
                    marginBottom: "1.5rem",
                  }}
                >
                  <div
                    style={{
                      color: "#888888",
                      fontSize: "12px",
                      fontFamily: "Orbitron, sans-serif",
                      textTransform: "uppercase",
                      letterSpacing: "1px",
                      marginBottom: "0.75rem",
                    }}
                  >
                    QUICK COMMANDS
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(2, 1fr)",
                      gap: "0.75rem",
                    }}
                  >
                    {[
                      {
                        text: "Add a task: Review project proposal",
                        icon: "📝",
                      },
                      { text: "Show all my tasks", icon: "📋" },
                      { text: "What can you help me with?", icon: "❓" },
                      { text: "Complete task 1", icon: "✅" },
                    ].map((action, index) => (
                      <button
                        key={index}
                        onClick={() => handleQuickReply(action.text)}
                        style={{
                          background: "#1a1a1a",
                          border: "1px solid rgba(128, 128, 128, 0.3)",
                          borderRadius: "8px",
                          padding: "0.75rem 1rem",
                          color: "#ffffff",
                          fontSize: "13px",
                          fontFamily: "monospace",
                          cursor: "pointer",
                          transition: "all 0.3s ease",
                          textAlign: "left",
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background =
                            "rgba(79, 70, 229, 0.2)";
                          e.currentTarget.style.borderColor =
                            "rgba(79, 70, 229, 0.5)";
                          e.currentTarget.style.transform = "translateY(-2px)";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = "#1a1a1a";
                          e.currentTarget.style.borderColor =
                            "rgba(128, 128, 128, 0.3)";
                          e.currentTarget.style.transform = "translateY(0)";
                        }}
                      >
                        <span style={{ fontSize: "16px" }}>{action.icon}</span>
                        <span>{action.text}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Input Area */}
              <div
                style={{
                  background: "#1a1a1a",
                  border: "1px solid rgba(128, 128, 128, 0.3)",
                  borderRadius: "12px",
                  padding: "1rem",
                  animation: "fadeInUp 0.6s ease-out 0.6s both",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-end",
                    gap: "1rem",
                  }}
                >
                  {/* Create Task Button */}
                  <div style={{ position: "relative" }}>
                    <button
                      onClick={() => setShowTaskForm(!showTaskForm)}
                      style={{
                        background: showTaskForm
                          ? "rgba(79, 70, 229, 0.3)"
                          : "rgba(128, 128, 128, 0.1)",
                        border: `1px solid ${
                          showTaskForm
                            ? "rgba(79, 70, 229, 0.5)"
                            : "rgba(128, 128, 128, 0.3)"
                        }`,
                        borderRadius: "8px",
                        padding: "0.75rem",
                        cursor: "pointer",
                        transition: "all 0.3s ease",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background =
                          "rgba(79, 70, 229, 0.2)";
                        e.currentTarget.style.borderColor =
                          "rgba(79, 70, 229, 0.5)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = showTaskForm
                          ? "rgba(79, 70, 229, 0.3)"
                          : "rgba(128, 128, 128, 0.1)";
                        e.currentTarget.style.borderColor = showTaskForm
                          ? "rgba(79, 70, 229, 0.5)"
                          : "rgba(128, 128, 128, 0.3)";
                      }}
                    >
                      <svg
                        style={{
                          width: "20px",
                          height: "20px",
                          color: showTaskForm ? "#8b5cf6" : "#888888",
                        }}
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
                    </button>
                  </div>

                  {/* Attachment Button */}
                  <div
                    style={{
                      position: "relative",
                    }}
                  >
                    <button
                      onClick={() =>
                        document.getElementById("file-upload").click()
                      }
                      style={{
                        background: "rgba(128, 128, 128, 0.1)",
                        border: "1px solid rgba(128, 128, 128, 0.3)",
                        borderRadius: "8px",
                        padding: "0.75rem",
                        cursor: "pointer",
                        transition: "all 0.3s ease",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background =
                          "rgba(79, 70, 229, 0.2)";
                        e.currentTarget.style.borderColor =
                          "rgba(79, 70, 229, 0.5)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background =
                          "rgba(128, 128, 128, 0.1)";
                        e.currentTarget.style.borderColor =
                          "rgba(128, 128, 128, 0.3)";
                      }}
                    >
                      <svg
                        style={{
                          width: "20px",
                          height: "20px",
                          color: "#888888",
                        }}
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"
                        />
                      </svg>
                    </button>
                    {/* Hidden file input */}
                    <input
                      id="file-upload"
                      type="file"
                      onChange={(e) => handleAttachmentChange(e.target.files)}
                      style={{ display: "none" }}
                      accept="image/*,.pdf,.doc,.docx,.txt"
                    />
                  </div>

                  <div style={{ flex: 1 }}>
                    <textarea
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Type a neural command... (Press Enter to send)"
                      style={{
                        width: "100%",
                        background: "#0a0a0a",
                        border: "1px solid rgba(128, 128, 128, 0.3)",
                        borderRadius: "8px",
                        padding: "1rem",
                        color: "#ffffff",
                        fontSize: "14px",
                        fontFamily: "monospace",
                        resize: "none",
                        minHeight: "60px",
                        outline: "none",
                        transition: "all 0.3s ease",
                      }}
                      onFocus={(e) => {
                        e.target.style.borderColor = "#4f46e5";
                        e.target.style.boxShadow =
                          "0 0 20px rgba(79, 70, 229, 0.2)";
                      }}
                      onBlur={(e) => {
                        e.target.style.borderColor = "rgba(128, 128, 128, 0.3)";
                        e.target.style.boxShadow = "none";
                      }}
                    />
                  </div>
                  <button
                    onClick={() => handleSend(inputMessage)}
                    disabled={!inputMessage.trim() || isLoading}
                    style={{
                      background: inputMessage.trim()
                        ? "linear-gradient(135deg, #b0b0b0, #808080)"
                        : "rgba(128, 128, 128, 0.2)",
                      border: "1px solid rgba(128, 128, 128, 0.3)",
                      borderRadius: "8px",
                      padding: "1rem 1.5rem",
                      color: inputMessage.trim() ? "#000000" : "#666666",
                      fontSize: "12px",
                      fontFamily: "Orbitron, sans-serif",
                      fontWeight: "600",
                      letterSpacing: "1px",
                      textTransform: "uppercase",
                      cursor: inputMessage.trim() ? "pointer" : "not-allowed",
                      transition: "all 0.3s ease",
                      minWidth: "120px",
                    }}
                    onMouseEnter={(e) => {
                      if (inputMessage.trim()) {
                        e.currentTarget.style.transform = "translateY(-2px)";
                        e.currentTarget.style.boxShadow =
                          "0 10px 30px rgba(176, 176, 176, 0.3)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (inputMessage.trim()) {
                        e.currentTarget.style.transform = "translateY(0)";
                        e.currentTarget.style.boxShadow = "none";
                      }
                    }}
                  >
                    {isLoading ? "PROCESSING..." : "TRANSMIT"}
                  </button>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    marginTop: "0.75rem",
                    paddingTop: "0.75rem",
                    borderTop: "1px solid rgba(128, 128, 128, 0.2)",
                  }}
                >
                  <div
                    style={{
                      color: "#888888",
                      fontSize: "11px",
                      fontFamily: "monospace",
                    }}
                  >
                    {isLoading
                      ? "Processing neural command..."
                      : attachedFile
                      ? `File attached: ${attachedFile.name}`
                      : "Ready for input"}
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "4px",
                    }}
                  >
                    <span
                      style={{
                        color: "#888888",
                        fontSize: "11px",
                        fontFamily: "monospace",
                      }}
                    >
                      ENCRYPTED:
                    </span>
                    <div
                      style={{
                        width: "8px",
                        height: "8px",
                        background: "#10b981",
                        borderRadius: "50%",
                        animation: "pulse 2s infinite",
                      }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Panel - System Info */}
            <div
              style={{
                width: "300px",
                background: "#111111",
                borderLeft: "1px solid rgba(128, 128, 128, 0.3)",
                padding: "2rem",
                display: "flex",
                flexDirection: "column",
                gap: "1.5rem",
              }}
            >
              <div
                style={{
                  background: "#1a1a1a",
                  border: "1px solid rgba(128, 128, 128, 0.3)",
                  borderRadius: "12px",
                  padding: "1.5rem",
                }}
              >
                <h3
                  style={{
                    color: "#ffffff",
                    fontSize: "14px",
                    fontFamily: "Orbitron, sans-serif",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                    marginBottom: "1rem",
                  }}
                >
                  SYSTEM STATUS
                </h3>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.75rem",
                  }}
                >
                  {[
                    {
                      label: "NEURAL NETWORK",
                      value: "ACTIVE",
                      color: "#10b981",
                      progress: 85,
                    },
                    {
                      label: "PROCESSING POWER",
                      value: "HIGH",
                      color: "#4f46e5",
                      progress: 72,
                    },
                    {
                      label: "MEMORY USAGE",
                      value: "OPTIMAL",
                      color: "#f59e0b",
                      progress: 48,
                    },
                    {
                      label: "RESPONSE TIME",
                      value: "42ms",
                      color: "#ec4899",
                      progress: 90,
                    },
                  ].map((item, index) => (
                    <div key={index}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: "0.25rem",
                        }}
                      >
                        <span
                          style={{
                            color: "#888888",
                            fontSize: "11px",
                            fontFamily: "monospace",
                          }}
                        >
                          {item.label}
                        </span>
                        <span
                          style={{
                            color: item.color,
                            fontSize: "11px",
                            fontFamily: "monospace",
                            fontWeight: "600",
                          }}
                        >
                          {item.value}
                        </span>
                      </div>
                      <div
                        style={{
                          width: "100%",
                          height: "4px",
                          background: "rgba(128, 128, 128, 0.2)",
                          borderRadius: "2px",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            width: `${item.progress}%`,
                            height: "100%",
                            background: `linear-gradient(90deg, ${item.color}, ${item.color}dd)`,
                            borderRadius: "2px",
                            transition: "width 0.6s ease-out",
                          }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div
                style={{
                  background: "#1a1a1a",
                  border: "1px solid rgba(128, 128, 128, 0.3)",
                  borderRadius: "12px",
                  padding: "1.5rem",
                }}
              >
                <h3
                  style={{
                    color: "#ffffff",
                    fontSize: "14px",
                    fontFamily: "Orbitron, sans-serif",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                    marginBottom: "1rem",
                  }}
                >
                  COMMAND LIBRARY
                </h3>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.5rem",
                  }}
                >
                  {[
                    {
                      command: "Add task: [description]",
                      desc: "Create new task",
                    },
                    { command: "Show tasks", desc: "View all tasks" },
                    {
                      command: "Complete task [id]",
                      desc: "Mark task as done",
                    },
                    {
                      command: "Set priority [high/medium/low]",
                      desc: "Change priority",
                    },
                    { command: "Generate report", desc: "Create task report" },
                  ].map((item, index) => (
                    <div
                      key={index}
                      style={{
                        background: "rgba(128, 128, 128, 0.1)",
                        border: "1px solid rgba(128, 128, 128, 0.2)",
                        borderRadius: "6px",
                        padding: "0.75rem",
                        cursor: "pointer",
                        transition: "all 0.3s ease",
                      }}
                      onClick={() => handleQuickReply(item.command)}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background =
                          "rgba(79, 70, 229, 0.2)";
                        e.currentTarget.style.borderColor =
                          "rgba(79, 70, 229, 0.5)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background =
                          "rgba(128, 128, 128, 0.1)";
                        e.currentTarget.style.borderColor =
                          "rgba(128, 128, 128, 0.2)";
                      }}
                    >
                      <div
                        style={{
                          color: "#ffffff",
                          fontSize: "12px",
                          fontFamily: "monospace",
                          marginBottom: "0.25rem",
                        }}
                      >
                        {item.command}
                      </div>
                      <div
                        style={{
                          color: "#888888",
                          fontSize: "11px",
                          fontFamily: "monospace",
                        }}
                      >
                        {item.desc}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div
                style={{
                  background: "#1a1a1a",
                  border: "1px solid rgba(128, 128, 128, 0.3)",
                  borderRadius: "12px",
                  padding: "1.5rem",
                }}
              >
                <h3
                  style={{
                    color: "#ffffff",
                    fontSize: "14px",
                    fontFamily: "Orbitron, sans-serif",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                    marginBottom: "1rem",
                  }}
                >
                  SESSION INFO
                </h3>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.75rem",
                  }}
                >
                  <div
                    style={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <span style={{ color: "#888888", fontSize: "12px" }}>
                      Messages:
                    </span>
                    <span style={{ color: "#ffffff", fontSize: "12px" }}>
                      {messages.length}
                    </span>
                  </div>
                  <div
                    style={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <span style={{ color: "#888888", fontSize: "12px" }}>
                      Session ID:
                    </span>
                    <span
                      style={{
                        color: "#4f46e5",
                        fontSize: "12px",
                        fontFamily: "monospace",
                      }}
                    >
                      {conversationId || "NEW"}
                    </span>
                  </div>
                  <div
                    style={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <span style={{ color: "#888888", fontSize: "12px" }}>
                      User ID:
                    </span>
                    <span
                      style={{
                        color: "#b0b0b0",
                        fontSize: "12px",
                        fontFamily: "monospace",
                      }}
                    >
                      {user?.id?.slice(0, 8)}...
                    </span>
                  </div>
                  <div
                    style={{ display: "flex", justifyContent: "space-between" }}
                  >
                    <span style={{ color: "#888888", fontSize: "12px" }}>
                      Status:
                    </span>
                    <span style={{ color: "#10b981", fontSize: "12px" }}>
                      Secure
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </>
    </ChatErrorBoundary>
  );
}
