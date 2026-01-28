import Head from "next/head";
import { useState, useEffect, useRef, FC, FormEvent, ChangeEvent } from "react";
import { useRouter } from "next/router";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/contexts/AuthContext";
import { authService } from "@/services/auth";
import AdvancedFilters, { FilterState } from "@/components/AdvancedFilters";
import CategoryTagManager, {
  DEFAULT_CATEGORIES,
} from "@/components/CategoryTagManager";
import AnalyticsDashboard from "@/components/AnalyticsDashboard";
import { filterTasks, sortTasks } from "@/utils/taskFilters";
import { useNotifications } from "@/hooks/useNotifications";
import { taskReminderService } from "@/utils/taskReminderService";
import Link from "next/link";

interface Task {
  id: string;
  title: string;
  description?: string;
  status: "pending" | "in_progress" | "completed";
  priority?: "low" | "medium" | "high";
  due_date?: string;
  created_at: string;
  updated_at: string;
  completed_at?: string;
  category?: string;
  tags?: string[];
  is_recurring?: boolean;
  recurrence_pattern?: string;
  reminder_enabled?: boolean;
  reminder_time?: string;
  reminder_minutes_before?: number;
}

interface Message {
  id: number;
  text: string;
  sender: "user" | "bot";
  timestamp: string;
  image?: string;
  modality?: "text" | "image";
  metadata?: any;
  tasksAffected?: string[];
  isError?: boolean;
}

interface SystemLog {
  id: string;
  status: string;
  text: string;
  color: "cyan" | "green" | "gray";
}

const Dashboard: FC = () => {
  const router = useRouter();
  const { user, logout, loading: authLoading } = useAuth();

  // User state - wait for auth to load before making API calls
  const userId = user?.id || "";
  const userName = user?.email?.split("@")[0] || "User";

  // Tasks state
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoadingTasks, setIsLoadingTasks] = useState<boolean>(true);

  // Chat state
  const [showChatModal, setShowChatModal] = useState<boolean>(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [conversationId, setConversationId] = useState<string | null>(null);

  // Image upload state
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Filter state
  const [filters, setFilters] = useState<FilterState>({
    status: "all",
    priority: "all",
    dateRange: "all",
    customStartDate: "",
    customEndDate: "",
    category: "all",
    searchQuery: "",
  });
  const [sortBy, setSortBy] = useState<string>("createdAt");

  // Analytics state
  const [showAnalytics, setShowAnalytics] = useState<boolean>(false);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState<boolean>(false);

  // Notifications
  const {
    isSupported: notificationsSupported,
    permission,
    requestPermission,
    sendNotification,
  } = useNotifications();

  const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

  // Terminal typing effect
  const [terminalText, setTerminalText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  // Terminal typing animation
  useEffect(() => {
    if (!isClient) return;

    const text = "> Initializing TaskFlow Dashboard...";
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

  // Auto-scroll chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Fetch tasks on mount - wait for auth to load
  useEffect(() => {
    if (userId && !authLoading) {
      fetchTasks();
    }
  }, [userId, authLoading]);

  // Setup notifications
  useEffect(() => {
    if (notificationsSupported && !permission.granted && !permission.denied) {
      // Auto-request permission
    }

    if (permission.granted) {
      taskReminderService.setNotificationCallback((title, body) => {
        sendNotification(title, { body });
      });
    }
  }, [notificationsSupported, permission]);

  const fetchTasks = async () => {
    setIsLoadingTasks(true);
    try {
      // Don't make API call if userId is empty (not authenticated)
      if (!userId) {
        console.warn('No user ID, skipping task fetch');
        setTasks([]);
        setIsLoadingTasks(false);
        return;
      }

      const token = authService.getAccessToken();
      if (!token) {
        console.warn('No access token, redirecting to login');
        router.push('/login');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/api/${userId}/tasks`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          // Token might be expired, try to refresh
          console.warn('Token expired, attempting refresh...');
          try {
            await authService.refreshAccessToken();
            // Retry the request with new token
            const retryResponse = await fetch(`${API_BASE_URL}/api/${userId}/tasks`, {
              method: 'GET',
              headers: {
                'Authorization': `Bearer ${authService.getAccessToken()}`,
                'Content-Type': 'application/json',
              },
            });

            if (!retryResponse.ok) {
              throw new Error('Retry failed');
            }

            const tasksData = await retryResponse.json();
            setTasks(tasksData);
            setIsLoadingTasks(false);
            return;
          } catch (refreshError) {
            console.error('Token refresh failed, redirecting to login');
            authService.clearTokens();
            router.push('/login');
            return;
          }
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const tasksData = await response.json();
      setTasks(tasksData);
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
      setTasks([]);
    } finally {
      setIsLoadingTasks(false);
    }
  };

  // Schedule reminders when tasks change
  useEffect(() => {
    if (permission.granted && tasks.length > 0) {
      taskReminderService.scheduleAllReminders(tasks);
    }
  }, [tasks, permission.granted]);

  const fetchAnalyticsData = async () => {
    if (!userId) return;

    setAnalyticsLoading(true);
    try {
      const token = authService.getAccessToken();
      if (!token) {
        throw new Error('No access token. Please log in again.');
      }

      const response = await fetch(`${API_BASE_URL}/api/${userId}/analytics?days=7`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        if (response.status === 401) {
          // Token might be expired, try to refresh
          console.warn('Token expired, attempting refresh...');
          try {
            await authService.refreshAccessToken();
            // Retry with new token
            const newToken = authService.getAccessToken();
            const retryResponse = await fetch(`${API_BASE_URL}/api/${userId}/analytics?days=7`, {
              method: 'GET',
              headers: {
                'Authorization': `Bearer ${newToken}`,
                'Content-Type': 'application/json',
              },
            });

            if (!retryResponse.ok) {
              throw new Error('Retry failed');
            }

            const data = await retryResponse.json();
            setAnalyticsData(data);
            return;
          } catch (refreshError) {
            console.error('Token refresh failed, redirecting to login');
            authService.clearTokens();
            router.push('/login');
            return;
          }
        }
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      setAnalyticsData(data);
    } catch (error) {
      console.error("Failed to fetch analytics:", error);
      // Set default empty data
      setAnalyticsData({
        task_stats: {
          total_tasks: 0,
          completed_tasks: 0,
          pending_tasks: 0,
          productivity: 0
        },
        daily_tasks: []
      });
    } finally {
      setAnalyticsLoading(false);
    }
  };

  // Listen for task creation events from other pages
  useEffect(() => {
    const handleTaskCreated = () => {
      fetchTasks();
      // If analytics view is currently shown, refresh analytics data too
      if (showAnalytics) {
        fetchAnalyticsData();
      }
    };

    window.addEventListener('taskflow_task_created', handleTaskCreated);

    // Cleanup listener on unmount
    return () => {
      window.removeEventListener('taskflow_task_created', handleTaskCreated);
    };
  }, [fetchTasks, showAnalytics, fetchAnalyticsData]);

  // Fetch analytics data when analytics view is shown
  useEffect(() => {
    if (showAnalytics && userId) {
      fetchAnalyticsData();
    }
  }, [showAnalytics, userId]);

  const handleImageSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        alert("Please select an image file");
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        alert("Image must be less than 10MB");
        return;
      }
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if ((!inputValue.trim() && !selectedImage) || isLoading) return;

    const currentInput = inputValue;
    const currentImagePreview = imagePreview;
    const modality = selectedImage ? "image" : "text";

    const userMessage: Message = {
      id: Date.now(),
      text: inputValue || (selectedImage ? "Uploaded an image" : ""),
      sender: "user",
      timestamp: new Date().toLocaleTimeString(),
      image: currentImagePreview || undefined,
      modality: modality,
    };
    setMessages((prev) => [...prev, userMessage]);

    setInputValue("");
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setIsLoading(true);

    try {
      const response = await callBackendAPI(
        currentInput,
        currentImagePreview,
        modality
      );

      const botMessage: Message = {
        id: Date.now() + 1,
        text: response.response,
        sender: "bot",
        timestamp: new Date().toLocaleTimeString(),
        metadata: response.metadata,
        tasksAffected: response.tasks_affected || [],
      };
      setMessages((prev) => [...prev, botMessage]);

      if (response.conversation_id && !conversationId) {
        setConversationId(response.conversation_id);
      }

      if (response.tasks_affected && response.tasks_affected.length > 0) {
        // Notify other pages that tasks were created/updated (for cross-page communication)
        localStorage.setItem('taskflow_task_created', JSON.stringify({
          taskId: response.tasks_affected[0] || 'unknown',
          timestamp: new Date().toISOString(),
          tasksAffected: response.tasks_affected
        }));
        window.dispatchEvent(new Event('taskflow_task_created'));

        await fetchTasks();
      }
    } catch (error) {
      console.error("API Error:", error);
      const errorMessage: Message = {
        id: Date.now() + 1,
        text:
          error instanceof Error
            ? error.message
            : "Sorry, I encountered an error. Please make sure the backend server is running.",
        sender: "bot",
        isError: true,
        timestamp: new Date().toLocaleTimeString(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const callBackendAPI = async (
    message: string,
    imageData: string | null,
    modality: string
  ) => {
    // Don't proceed if not authenticated
    if (!userId) {
      throw new Error('Not authenticated. Please log in again.');
    }

    const metadata: any = {};
    if (imageData) {
      metadata.image_data = imageData;
    }

    const token = authService.getAccessToken();
    if (!token) {
      throw new Error('No access token. Please log in again.');
    }

    const response = await fetch(`${API_BASE_URL}/api/${userId}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
      },
      body: JSON.stringify({
        message: message || "Process this image",
        modality: modality,
        conversation_id: conversationId,
        metadata: metadata,
      }),
    });

    if (!response.ok) {
      if (response.status === 401) {
        // Token might be expired, try to refresh
        console.warn('Token expired, attempting refresh...');
        try {
          await authService.refreshAccessToken();
          // Retry with new token
          const newToken = authService.getAccessToken();
          const retryResponse = await fetch(`${API_BASE_URL}/api/${userId}/chat`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${newToken}`,
            },
            body: JSON.stringify({
              message: message || "Process this image",
              modality: modality,
              conversation_id: conversationId,
              metadata: metadata,
            }),
          });

          if (!retryResponse.ok) {
            throw new Error('Retry failed');
          }

          return await retryResponse.json();
        } catch (refreshError) {
          console.error('Token refresh failed, redirecting to login');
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

    return await response.json();
  };

  // Calculate statistics
  const totalTasks = tasks.length;
  const pendingTasks = tasks.filter((t) => t.status === "pending").length;
  const inProgressTasks = tasks.filter(
    (t) => t.status === "in_progress"
  ).length;
  const completedTasks = tasks.filter((t) => t.status === "completed").length;
  const activeTasks = pendingTasks + inProgressTasks;

  // Apply filters and sorting
  const filteredTasks = sortTasks(filterTasks(tasks, filters), sortBy);

  // Get unique categories for filter dropdown
  const uniqueCategories = Array.from(
    new Set(tasks.map((t) => t.category).filter(Boolean))
  ) as string[];
  const allCategories = Array.from(new Set([...DEFAULT_CATEGORIES.map((c) => c.name), ...uniqueCategories]));

  // Generate system logs from tasks
  const systemLogs: SystemLog[] = tasks
    .slice(-6)
    .reverse()
    .map((task) => ({
      id: task.id,
      status: task.status.toUpperCase().replace("_", "_"),
      text: task.title,
      color:
        task.status === "completed"
          ? "green"
          : task.status === "in_progress"
          ? "cyan"
          : "gray",
    }));

  const quickCommands = [
    "Add new task: Review code",
    "Show pending tasks",
    "Complete task #1",
    "List all my tasks",
  ];

  // Client-side Terminal Cursor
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

  return (
    <ProtectedRoute>
      <Head>
        <title>Dashboard - TaskFlow AI</title>
        <meta
          name="description"
          content="Advanced AI-powered task management dashboard"
        />
      </Head>

      <style jsx global>{`
        :root {
          /* Base Colors - Black to Gray */
          --bg-primary: #000000;
          --bg-secondary: #080808;
          --bg-tertiary: #101010;

          /* Text Colors - White to Gray */
          --text-primary: #ffffff;
          --text-secondary: #f0f0f0;
          --text-tertiary: #aaaaaa;

          /* Accents - GRAY SCALE ONLY */
          --accent-primary: #b0b0b0; /* Light gray */
          --accent-secondary: #808080; /* Medium gray */
          --accent-tertiary: #606060; /* Dark gray */

          /* Borders - Gray */
          --border-color: #2d2d2d;
          --card-bg: rgba(30, 30, 30, 0.75);

          /* Glow Effects - WHITE/GRAY ONLY */
          --glow-sm: 0 0 10px rgba(255, 255, 255, 0.1);
          --glow-md: 0 0 20px rgba(255, 255, 255, 0.15);
          --glow-lg: 0 0 30px rgba(255, 255, 255, 0.2);

          /* Additional Gray Variations */
          --surface-hover: rgba(255, 255, 255, 0.05);
          --surface-active: rgba(255, 255, 255, 0.1);
          --divider-color: #383838;

          /* Text Glows */
          --text-glow: 0 0 8px rgba(255, 255, 255, 0.2);
          --text-glow-subtle: 0 0 4px rgba(255, 255, 255, 0.1);

          /* Border Glows */
          --border-glow: 0 0 0 1px rgba(255, 255, 255, 0.05);
          --border-glow-accent: 0 0 0 1px rgba(180, 180, 180, 0.2);

          /* Card Glow */
          --card-glow: 0 8px 32px rgba(0, 0, 0, 0.5),
            0 0 20px rgba(255, 255, 255, 0.05);
        }

        body {
          background: var(--bg-primary);
          color: var(--text-primary);
          font-family: "Exo 2", "Rajdhani", sans-serif;
          overflow-x: hidden;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
          margin: 0;
          padding: 0;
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
            /* Now gray */ transparent
          );
          box-shadow: 0 0 10px rgba(255, 255, 255, 0.15); /* White glow */
          z-index: 9999;
          pointer-events: none;
          opacity: 0.5;
          animation: scan 2s linear infinite;
        }

        @keyframes scan {
          0% {
            transform: translateY(-100%);
          }
          100% {
            transform: translateY(100vh);
          }
        }

        /* Optional: Additional animations for gray theme */
        @keyframes pulse-gray {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0.7;
          }
        }

        @keyframes float {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-10px);
          }
        }

        /* Utility classes for the gray theme */
        .text-accent-primary {
          color: var(--accent-primary);
        }

        .text-accent-secondary {
          color: var(--accent-secondary);
        }

        .text-accent-tertiary {
          color: var(--accent-tertiary);
        }

        .bg-surface {
          background: var(--card-bg);
          border: 1px solid var(--border-color);
        }

        .bg-surface-hover:hover {
          background: var(--surface-hover);
        }

        .border-glow {
          box-shadow: var(--border-glow-accent), var(--glow-sm);
        }

        .card-glow {
          box-shadow: var(--card-glow);
        }

        .text-glow {
          text-shadow: var(--text-glow);
        }

        .text-glow-subtle {
          text-shadow: var(--text-glow-subtle);
        }

        /* Button styles for gray theme */
        .btn-gray {
          background: linear-gradient(
            135deg,
            var(--accent-primary),
            var(--accent-secondary)
          );
          color: var(--bg-primary);
          border: none;
          padding: 12px 24px;
          border-radius: 8px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: var(--glow-sm);
        }

        .btn-gray:hover {
          transform: translateY(-2px);
          box-shadow: var(--glow-md);
        }

        .btn-gray:active {
          transform: translateY(0);
          box-shadow: var(--glow-sm);
        }

        /* Input styles */
        .input-gray {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--border-color);
          color: var(--text-primary);
          padding: 12px 16px;
          border-radius: 6px;
          font-family: inherit;
          transition: all 0.3s ease;
        }

        .input-gray:focus {
          outline: none;
          border-color: var(--accent-primary);
          box-shadow: var(--glow-sm);
        }

        /* Card styles */
        .card-gray {
          background: var(--card-bg);
          border: 1px solid var(--border-color);
          border-radius: 12px;
          padding: 20px;
          backdrop-filter: blur(10px);
          box-shadow: var(--card-glow);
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

        /* Tech Cards */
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
          box-shadow: var(--glow-md);
          transform: translateY(-5px);
        }

        .tech-card:hover::before {
          transform: scaleX(1);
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
          box-shadow: var(--glow-sm);
          transform: translateY(-2px);
        }

        .btn-primary-tech {
          background: var(--accent-primary);
          color: var(--bg-primary);
          border: 1px solid var(--accent-primary);
          box-shadow: var(--glow-md);
        }

        .btn-primary-tech:hover {
          background: transparent;
          color: var(--accent-primary);
          box-shadow: var(--glow-lg);
          transform: translateY(-2px);
        }

        /* Dashboard Terminal */
        .dashboard-terminal {
          background: rgba(10, 10, 10, 0.9);
          border: 1px solid var(--border-color);
          padding: 2rem;
          font-family: "Share Tech Mono", monospace;
          margin-bottom: 2rem;
        }

        .terminal-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 1.5rem;
          color: var(--accent-secondary);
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
          min-height: 60px;
        }

        /* Digital Counters */
        .digital-counter {
          font-family: "Orbitron", sans-serif;
          font-size: 3.5rem;
          font-weight: 700;
          color: var(--accent-primary);
          margin-bottom: 0.5rem;
          text-shadow: var(--glow-sm);
        }

        .counter-label {
          font-family: "Rajdhani", sans-serif;
          font-size: 0.9rem;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 2px;
          font-weight: 500;
        }

        /* Section Titles */
        .section-title {
          font-family: "Orbitron", sans-serif;
          font-size: 2.5rem;
          font-weight: 700;
          margin-bottom: 1rem;
          color: var(--text-primary);
          text-transform: uppercase;
          letter-spacing: 2px;
        }

        .section-subtitle {
          color: var(--text-secondary);
          font-family: "Exo 2", sans-serif;
          font-size: 1.1rem;
          margin-bottom: 2rem;
          line-height: 1.6;
          font-weight: 300;
          letter-spacing: 1px;
        }

        /* Task Items */
        .task-item {
          background: var(--card-bg);
          border: 1px solid var(--border-color);
          border-radius: 0;
          padding: 1.5rem;
          transition: all 0.3s ease;
          margin-bottom: 1rem;
        }

        .task-item:hover {
          border-color: var(--accent-primary);
          box-shadow: var(--glow-sm);
          transform: translateX(5px);
        }

        /* System Logs */
        .system-log {
          font-family: "Share Tech Mono", monospace;
          font-size: 0.9rem;
          padding: 0.75rem;
          border-left: 2px solid var(--border-color);
          margin-bottom: 0.5rem;
          transition: all 0.3s ease;
        }

        .system-log:hover {
          border-left-color: var(--accent-primary);
          background: rgba(0, 255, 157, 0.05);
        }

        /* Responsive */
        @media (max-width: 1200px) {
          .nav-grid {
            grid-template-columns: 1fr;
            gap: 1.5rem;
          }
          .nav-links {
            display: none;
          }
        }

        @media (max-width: 768px) {
          .robotics-nav {
            padding: 1.5rem 2rem;
          }
          .section-title {
            font-size: 2rem;
          }
          .digital-counter {
            font-size: 2.5rem;
          }
        }
      `}</style>

     

      {/* Robotics Navigation */}
      <nav className="robotics-nav">
        <div className="nav-grid">
          <Link href="/" className="nav-logo">
            TASKFLOW
          </Link>

          <div className="nav-links">
            <Link href="/dashboard" className="nav-link">
              DASHBOARD
            </Link>
            <button onClick={() => setShowChatModal(true)} className="nav-link">
              AI ASSISTANT
            </button>
            <button
              onClick={() => setShowAnalytics(!showAnalytics)}
              className="nav-link"
            >
              ANALYTICS
            </button>
            <Link href="/profile" className="nav-link">
              PROFILE
            </Link>
          </div>

          <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
            <span
              className="text-sm"
              style={{
                color: "var(--text-secondary)",
                fontFamily: "'Rajdhani', sans-serif",
              }}
            >
              {userName.toUpperCase()}
            </span>
            <button
              onClick={() => logout()}
              className="tech-btn btn-outline-tech"
            >
              LOGOUT
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="min-h-screen pt-24 pb-12 px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Dashboard Terminal */}
          <div className="dashboard-terminal">
            <div className="terminal-header">
              <div className="terminal-dots">
                <div className="terminal-dot dot-red"></div>
                <div className="terminal-dot dot-yellow"></div>
                <div className="terminal-dot dot-green"></div>
              </div>
              <div>SYSTEM DASHBOARD</div>
            </div>
            <div className="terminal-content">
              <div>{terminalText}</div>
              <TerminalCursor />
              <br />
              <br />
              <div style={{ color: "var(--accent-secondary)" }}>
                {`> User: ${userName}`}
                <br />
                {`> Session: ACTIVE`}
                <br />
                {`> Tasks Loaded: ${tasks.length}`}
                <br />
                {`> System Status: ONLINE`}
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div className="tech-card">
              <div className="digital-counter">{totalTasks}</div>
              <div className="counter-label">Total Tasks</div>
            </div>

            <div className="tech-card">
              <div className="digital-counter">{activeTasks}</div>
              <div className="counter-label">Active Tasks</div>
            </div>

            <div className="tech-card">
              <div className="digital-counter">{pendingTasks}</div>
              <div className="counter-label">Pending</div>
            </div>

            <div className="tech-card">
              <div className="digital-counter">{completedTasks}</div>
              <div className="counter-label">Completed</div>
            </div>
          </div>

          {/* Main Content Grid */}
          {showAnalytics ? (
            // Analytics view
            <div className="lg:col-span-3">
              <h2 className="section-title">NEURAL ANALYTICS</h2>
              <p className="section-subtitle">
                MONITORING PRODUCTIVITY METRICS AND PERFORMANCE INDICATORS
              </p>

              {analyticsLoading ? (
                <div className="text-center py-12">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
                  <p
                    className="mt-4"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    LOADING ANALYTICS...
                  </p>
                </div>
              ) : (
                <AnalyticsDashboard analyticsData={analyticsData} tasks={tasks} />
              )}
            </div>
          ) : (
            // Regular tasks view
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Tasks Section - 2 columns */}
              <div className="lg:col-span-2">
                <h2 className="section-title">TASK MATRIX</h2>
                <p className="section-subtitle">
                  MANAGE YOUR MISSIONS WITH PRECISION AND EFFICIENCY
                </p>

                {/* Filters */}
                <AdvancedFilters
                  filters={filters}
                  onFilterChange={setFilters}
                  categories={allCategories}
                />

                {/* Sort Controls */}
                <div className="flex items-center gap-4 mb-6">
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-transparent border border-gray-700 text-white px-4 py-2 rounded-none font-mono"
                    style={{ fontFamily: "'Share Tech Mono', monospace" }}
                  >
                    <option value="createdAt">CREATED AT</option>
                    <option value="dueDate">DUE DATE</option>
                    <option value="priority">PRIORITY</option>
                    <option value="status">STATUS</option>
                  </select>

                  <button
                    onClick={() => setShowChatModal(true)}
                    className="tech-btn btn-primary-tech"
                  >
                    NEW TASK
                  </button>
                </div>

                {/* Tasks List */}
                <div className="space-y-4">
                  {isLoadingTasks ? (
                    <div className="text-center py-12">
                      <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
                      <p
                        className="mt-4"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        LOADING TASKS...
                      </p>
                    </div>
                  ) : filteredTasks.length === 0 ? (
                    <div className="tech-card text-center">
                      <div
                        className="text-6xl mb-4"
                        style={{ color: "var(--text-tertiary)" }}
                      >
                        [EMPTY]
                      </div>
                      <p style={{ color: "var(--text-secondary)" }}>
                        NO TASKS FOUND. CREATE YOUR FIRST MISSION.
                      </p>
                      <button
                        onClick={() => setShowChatModal(true)}
                        className="tech-btn btn-primary-tech mt-4"
                      >
                        CREATE TASK
                      </button>
                    </div>
                  ) : (
                    filteredTasks.map((task) => (
                      <div key={task.id} className="task-item">
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="flex items-center gap-3 mb-2">
                              <h3
                                className="text-xl font-bold"
                                style={{
                                  color: "var(--text-primary)",
                                  fontFamily: "'Rajdhani', sans-serif",
                                }}
                              >
                                {task.title}
                              </h3>
                              <span
                                className={`text-xs px-3 py-1 ${
                                  task.status === "completed"
                                    ? "bg-green-500/20 text-green-400"
                                    : "bg-yellow-500/20 text-yellow-400"
                                }`}
                              >
                                {task.status.replace("_", " ").toUpperCase()}
                              </span>
                              {task.priority && (
                                <span
                                  className={`text-xs px-3 py-1 ${
                                    task.priority === "high"
                                      ? "bg-red-500/20 text-red-400"
                                      : "bg-blue-500/20 text-blue-400"
                                  }`}
                                >
                                  {task.priority.toUpperCase()}
                                </span>
                              )}
                            </div>

                            {task.description && (
                              <p
                                className="mb-3"
                                style={{ color: "var(--text-secondary)" }}
                              >
                                {task.description}
                              </p>
                            )}

                            <div
                              className="flex items-center gap-4 text-sm"
                              style={{ color: "var(--text-tertiary)" }}
                            >
                              {task.due_date && (
                                <span>
                                  DUE:{" "}
                                  {new Date(task.due_date).toLocaleDateString()}
                                </span>
                              )}
                              <span>ID: {String(task.id)}</span>
                              {task.category && (
                                <span className="px-2 py-1 bg-gray-800">
                                  {task.category}
                                </span>
                              )}
                            </div>
                          </div>

                          <button
                            onClick={() => {
                              setInputValue(`Update task: ${task.title}`);
                              setShowChatModal(true);
                            }}
                            className="tech-btn btn-outline-tech"
                          >
                            EDIT
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* System Logs - 1 column */}
              <div>
                <h2 className="section-title">SYSTEM LOGS</h2>
                <p className="section-subtitle">REAL-TIME ACTIVITY MONITOR</p>

                <div className="tech-card">
                  <div className="space-y-2">
                    {systemLogs.map((log) => (
                      <div key={log.id} className="system-log">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              log.color === "cyan"
                                ? "bg-cyan-500"
                                : log.color === "green"
                                ? "bg-green-500"
                                : "bg-gray-500"
                            }`}
                          ></span>
                          <span
                            className="text-xs"
                            style={{ color: "var(--text-tertiary)" }}
                          >
                            [{log.status}]
                          </span>
                          <span className="flex-1 truncate">{log.text}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Quick Commands */}
                  <div className="mt-8">
                    <h3
                      className="text-lg font-bold mb-4"
                      style={{
                        color: "var(--text-primary)",
                        fontFamily: "'Rajdhani', sans-serif",
                      }}
                    >
                      QUICK COMMANDS
                    </h3>
                    <div className="space-y-2">
                      {quickCommands.map((cmd, i) => (
                        <button
                          key={i}
                          onClick={() => {
                            setInputValue(cmd);
                            setShowChatModal(true);
                          }}
                          className="w-full text-left p-3 border border-gray-800 hover:border-green-500 transition-colors"
                          style={{ fontFamily: "'Share Tech Mono', monospace" }}
                        >
                          {">"} {cmd}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* AI Chat Modal */}
      {showChatModal && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-none w-full max-w-4xl max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-700">
              <div>
                <h2
                  className="text-2xl font-bold"
                  style={{
                    color: "var(--text-primary)",
                    fontFamily: "'Orbitron', sans-serif",
                  }}
                >
                  AI ASSISTANT TERMINAL
                </h2>
                <p
                  className="text-sm"
                  style={{ color: "var(--text-secondary)" }}
                >
                  NEURAL NETWORK INTERFACE
                </p>
              </div>
              <button
                onClick={() => setShowChatModal(false)}
                className="w-10 h-10 flex items-center justify-center hover:bg-gray-800 transition-colors"
              >
                <span
                  className="text-2xl"
                  style={{ color: "var(--text-primary)" }}
                >
                  ×
                </span>
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-black">
              {messages.length === 0 ? (
                <div className="text-center py-12">
                  <div
                    className="text-6xl mb-4"
                    style={{ color: "var(--accent-primary)" }}
                  >
                    [SYSTEM READY]
                  </div>
                  <p
                    className="mb-8"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    INPUT YOUR COMMAND TO INTERACT WITH THE AI ASSISTANT
                  </p>
                </div>
              ) : (
                <>
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${
                        msg.sender === "user" ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-lg rounded-none px-4 py-3 ${
                          msg.sender === "user"
                            ? "bg-green-500/10 border border-green-500/30"
                            : msg.isError
                            ? "bg-red-500/10 border border-red-500/30"
                            : "bg-gray-800 border border-gray-700"
                        }`}
                      >
                        {msg.image && (
                          <img
                            src={msg.image}
                            alt="Uploaded"
                            className="mb-3 max-h-48"
                          />
                        )}
                        <p
                          className="whitespace-pre-wrap font-mono"
                          style={{ color: "var(--text-primary)" }}
                        >
                          {msg.text}
                        </p>
                        <p
                          className="text-xs mt-2"
                          style={{ color: "var(--text-tertiary)" }}
                        >
                          {msg.timestamp}
                        </p>
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="bg-gray-800 border border-gray-700 px-4 py-3">
                        <div className="flex space-x-2">
                          {[1, 2, 3].map((i) => (
                            <div
                              key={i}
                              className="w-2 h-2 bg-green-500 rounded-full animate-pulse"
                              style={{ animationDelay: `${i * 0.2}s` }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Input */}
            <div className="p-6 border-t border-gray-700">
              {imagePreview && (
                <div className="mb-4 relative inline-block">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="max-h-32 border border-green-500"
                  />
                  <button
                    onClick={removeImage}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white text-xs flex items-center justify-center"
                  >
                    ×
                  </button>
                </div>
              )}
              <form onSubmit={handleSubmit} className="flex gap-4">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isLoading}
                  className="px-4 py-2 border border-gray-700 hover:border-green-500 disabled:opacity-50"
                >
                  📷
                </button>
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="ENTER COMMAND..."
                  className="flex-1 bg-transparent border border-gray-700 px-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-green-500 font-mono"
                  disabled={isLoading}
                  style={{ fontFamily: "'Share Tech Mono', monospace" }}
                />
                <button
                  type="submit"
                  disabled={isLoading || (!inputValue.trim() && !selectedImage)}
                  className="tech-btn btn-primary-tech"
                >
                  SEND
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </ProtectedRoute>
  );
};

export default Dashboard;
