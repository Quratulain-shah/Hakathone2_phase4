import Head from 'next/head'
import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { authService } from '@/services/auth'

export default function Analytics() {
  const { user, loading: authLoading } = useAuth()
  const [userId, setUserId] = useState('')
  const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

  const [timeRange, setTimeRange] = useState('7d')
  const [analytics, setAnalytics] = useState(null)
  const [isLoading, setIsLoading] = useState(true)

  // Set userId only after auth is loaded (client-side only)
  useEffect(() => {
    if (!authLoading && user?.id) {
      setUserId(user.id)
    }
  }, [user, authLoading])

  // Fetch analytics when userId is available
  useEffect(() => {
    if (userId) {
      fetchAnalytics()
    }
  }, [userId, timeRange])

  const fetchAnalytics = async () => {
    setIsLoading(true)
    try {
      const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90
      const token = authService.getAccessToken()
      const response = await fetch(`${API_BASE_URL}/api/${userId}/analytics?days=${days}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        if (response.status === 401) {
          // Token might be expired, try to refresh
          try {
            await authService.refreshAccessToken()
            const newToken = authService.getAccessToken()
            const retryResponse = await fetch(`${API_BASE_URL}/api/${userId}/analytics?days=${days}`, {
              method: 'GET',
              headers: {
                'Authorization': `Bearer ${newToken}`,
                'Content-Type': 'application/json',
              },
            })
            if (!retryResponse.ok) {
              throw new Error('Retry failed')
            }
            const analyticsData = await retryResponse.json()
            setAnalytics(analyticsData)
            setIsLoading(false)
            return
          } catch (refreshError) {
            console.error('Token refresh failed')
            authService.clearTokens()
            window.location.href = '/login'
            return
          }
        }
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const analyticsData = await response.json()
      setAnalytics(analyticsData)
    } catch (error) {
      console.error('Failed to fetch analytics:', error)
      // Set default empty data (matching backend response structure)
      const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90
      setAnalytics({
        task_stats: {
          total_tasks: 0,
          completed_tasks: 0,
          pending_tasks: 0,
          productivity: 0
        },
        daily_tasks: Array.from({ length: days }, (_, i) => ({
          day: `Day ${i + 1}`,
          completed: 0,
          pending: 0
        })),
        project_progress: [
          { name: 'Project Alpha', progress: 75, tasks: { completed: 15, total: 20 } },
          { name: 'Project Beta', progress: 40, tasks: { completed: 8, total: 20 } },
          { name: 'Project Gamma', progress: 90, tasks: { completed: 18, total: 20 } }
        ]
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Extract data from analytics or use defaults
  const taskData = analytics?.daily_tasks || []
  const projectData = analytics?.project_progress || []
  const stats = analytics ? {
    totalTasks: analytics.task_stats?.total_tasks || 0,
    completedTasks: analytics.task_stats?.completed_tasks || 0,
    pendingTasks: analytics.task_stats?.pending_tasks || 0,
    completedProjects: 0, // Backend doesn't provide project stats
    totalProjects: 0,     // Backend doesn't provide project stats
    productivity: analytics.task_stats?.productivity || 0
  } : {
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    completedProjects: 0,
    totalProjects: 0,
    productivity: 0
  }

  return (
    <>
      <Head>
        <title>Neural Analytics - TaskFlow AI</title>
        <meta name="description" content="TaskFlow AI Neural Analytics Dashboard" />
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

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }

        @keyframes glow {
          0%, 100% { box-shadow: 0 0 20px rgba(79, 70, 229, 0.3); }
          50% { box-shadow: 0 0 40px rgba(79, 70, 229, 0.6); }
        }

        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }

        @keyframes shine {
          0% { transform: translateX(-100%) rotate(45deg); }
          100% { transform: translateX(200%) rotate(45deg); }
        }

        .animate-fadeIn {
          animation: fadeInUp 0.6s ease-out;
        }

        .animate-fadeInDown {
          animation: fadeInDown 0.6s ease-out;
        }

        .animate-fadeInUp {
          animation: fadeInUp 0.6s ease-out;
        }

        .animate-fadeInLeft {
          animation: fadeInLeft 0.6s ease-out;
        }

        .animate-delay-100 { animation-delay: 0.1s; }
        .animate-delay-200 { animation-delay: 0.2s; }
        .animate-delay-300 { animation-delay: 0.3s; }
        .animate-delay-400 { animation-delay: 0.4s; }
        .animate-delay-500 { animation-delay: 0.5s; }

        .stagger-children > *:nth-child(1) { animation-delay: 0.1s; }
        .stagger-children > *:nth-child(2) { animation-delay: 0.2s; }
        .stagger-children > *:nth-child(3) { animation-delay: 0.3s; }
        .stagger-children > *:nth-child(4) { animation-delay: 0.4s; }

        .hover-lift {
          transition: all 0.3s ease;
        }

        .hover-lift:hover {
          transform: translateY(-5px);
        }

        .gradient-text {
          background: linear-gradient(135deg, #b0b0b0, #808080, #606060);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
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

      {/* Main Container with left margin */}
      <div style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0a0a0a 0%, #111111 50%, #0a0a0a 100%)',
        color: '#ffffff',
        fontFamily: 'Inter, sans-serif',
        marginLeft: '50px', // Adjust based on your sidebar width
        position: 'relative'
      }}>
        {/* Header - Fixed without blur */}
        <div style={{
          background: '#111111',
          borderBottom: '1px solid rgba(128, 128, 128, 0.3)',
          padding: '1.5rem 2rem',
          position: 'sticky',
          top: 0,
          zIndex: 10
        }}>
          <div className="animate-fadeInDown">
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              marginBottom: '0.5rem'
            }}>
              <div style={{
                width: '40px',
                height: '40px',
                background: 'linear-gradient(135deg, #b0b0b0, #808080)',
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 20px rgba(255, 255, 255, 0.1)',
                animation: 'pulse 2s infinite'
              }}>
                <svg style={{ width: '24px', height: '24px', color: 'white' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h1 style={{
                fontFamily: 'Orbitron, sans-serif',
                fontSize: '32px',
                fontWeight: '700',
                background: 'linear-gradient(135deg, #ffffff, #b0b0b0, #808080)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                letterSpacing: '1px'
              }}>
                NEURAL ANALYTICS
              </h1>
            </div>
            <p style={{
              color: '#888888',
              fontSize: '14px',
              fontFamily: 'monospace',
              marginLeft: '3.5rem'
            }}>
              Monitoring productivity metrics and performance indicators
            </p>
          </div>
        </div>

        {/* Main Content Area */}
        <div style={{
          padding: '2rem',
          overflowY: 'auto'
        }}>
          <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
            {/* Time Range Selector */}
            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              marginBottom: '2rem'
            }}>
              <div style={{
                background: '#1a1a1a',
                border: '1px solid rgba(128, 128, 128, 0.3)',
                borderRadius: '12px',
                padding: '4px',
                display: 'inline-flex',
                gap: '4px'
              }}>
                {['7d', '30d', '90d'].map((range) => (
                  <button
                    key={range}
                    onClick={() => setTimeRange(range)}
                    style={{
                      padding: '0.75rem 1.5rem',
                      fontFamily: 'Orbitron, sans-serif',
                      fontSize: '12px',
                      fontWeight: '600',
                      letterSpacing: '1px',
                      border: 'none',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease',
                      background: timeRange === range
                        ? 'linear-gradient(135deg, #b0b0b0, #808080)'
                        : 'transparent',
                      color: timeRange === range ? '#000000' : '#888888',
                      textTransform: 'uppercase'
                    }}
                    onMouseEnter={e => {
                      if (timeRange !== range) {
                        e.currentTarget.style.background = 'rgba(128, 128, 128, 0.1)';
                        e.currentTarget.style.color = '#ffffff';
                      }
                    }}
                    onMouseLeave={e => {
                      if (timeRange !== range) {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.color = '#888888';
                      }
                    }}
                  >
                    {range}
                  </button>
                ))}
              </div>
            </div>

            {/* Stats Cards */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '1.5rem',
              marginBottom: '2rem'
            }} className="stagger-children">
              {/* Total Tasks Card */}
              <div style={{
                background: '#1a1a1a',
                border: '1px solid rgba(128, 128, 128, 0.3)',
                borderRadius: '16px',
                padding: '1.5rem',
                animation: 'fadeInUp 0.6s ease-out'
              }} className="hover-lift">
                <p style={{
                  color: '#888888',
                  fontSize: '12px',
                  fontFamily: 'Orbitron, sans-serif',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  marginBottom: '1rem'
                }}>
                  TOTAL TASKS
                </p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <p style={{
                    fontSize: '36px',
                    fontWeight: '700',
                    background: 'linear-gradient(135deg, #ffffff, #b0b0b0)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text'
                  }}>
                    {stats.totalTasks}
                  </p>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    background: 'rgba(176, 176, 176, 0.1)',
                    border: '1px solid rgba(176, 176, 176, 0.3)',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <svg style={{ width: '24px', height: '24px', color: '#b0b0b0' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Completed Tasks Card */}
              <div style={{
                background: '#1a1a1a',
                border: '1px solid rgba(79, 70, 229, 0.3)',
                borderRadius: '16px',
                padding: '1.5rem',
                animation: 'fadeInUp 0.6s ease-out 0.1s both'
              }} className="hover-lift">
                <p style={{
                  color: '#888888',
                  fontSize: '12px',
                  fontFamily: 'Orbitron, sans-serif',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  marginBottom: '1rem'
                }}>
                  COMPLETED
                </p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <p style={{
                    fontSize: '36px',
                    fontWeight: '700',
                    background: 'linear-gradient(135deg, #4f46e5, #8b5cf6)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text'
                  }}>
                    {stats.completedTasks}
                  </p>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    background: 'rgba(79, 70, 229, 0.1)',
                    border: '1px solid rgba(79, 70, 229, 0.3)',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <svg style={{ width: '24px', height: '24px', color: '#4f46e5' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Pending Tasks Card */}
              <div style={{
                background: '#1a1a1a',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                borderRadius: '16px',
                padding: '1.5rem',
                animation: 'fadeInUp 0.6s ease-out 0.2s both'
              }} className="hover-lift">
                <p style={{
                  color: '#888888',
                  fontSize: '12px',
                  fontFamily: 'Orbitron, sans-serif',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  marginBottom: '1rem'
                }}>
                  PENDING
                </p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <p style={{
                    fontSize: '36px',
                    fontWeight: '700',
                    background: 'linear-gradient(135deg, #f59e0b, #fbbf24)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text'
                  }}>
                    {stats.pendingTasks}
                  </p>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    background: 'rgba(245, 158, 11, 0.1)',
                    border: '1px solid rgba(245, 158, 11, 0.3)',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <svg style={{ width: '24px', height: '24px', color: '#f59e0b' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
              </div>

              {/* Productivity Card */}
              <div style={{
                background: '#1a1a1a',
                border: '1px solid rgba(16, 185, 129, 0.3)',
                borderRadius: '16px',
                padding: '1.5rem',
                animation: 'fadeInUp 0.6s ease-out 0.3s both'
              }} className="hover-lift">
                <p style={{
                  color: '#888888',
                  fontSize: '12px',
                  fontFamily: 'Orbitron, sans-serif',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  marginBottom: '1rem'
                }}>
                  PRODUCTIVITY
                </p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <p style={{
                    fontSize: '36px',
                    fontWeight: '700',
                    background: 'linear-gradient(135deg, #10b981, #34d399)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text'
                  }}>
                    {stats.productivity}%
                  </p>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    background: 'rgba(16, 185, 129, 0.1)',
                    border: '1px solid rgba(16, 185, 129, 0.3)',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <svg style={{ width: '24px', height: '24px', color: '#10b981' }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Charts Section */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
              gap: '1.5rem',
              marginBottom: '2rem'
            }}>
              {/* Task Completion Chart */}
              <div style={{
                background: '#1a1a1a',
                border: '1px solid rgba(128, 128, 128, 0.3)',
                borderRadius: '16px',
                padding: '1.5rem',
                animation: 'fadeInUp 0.6s ease-out 0.4s both'
              }} className="hover-lift">
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '1.5rem'
                }}>
                  <h3 style={{
                    fontFamily: 'Orbitron, sans-serif',
                    fontSize: '16px',
                    fontWeight: '600',
                    color: '#ffffff',
                    textTransform: 'uppercase',
                    letterSpacing: '1px'
                  }}>
                    TASK COMPLETION TREND
                  </h3>
                  <div style={{
                    padding: '0.25rem 0.75rem',
                    background: 'rgba(79, 70, 229, 0.1)',
                    border: '1px solid rgba(79, 70, 229, 0.3)',
                    borderRadius: '20px',
                    fontSize: '12px',
                    color: '#4f46e5',
                    fontFamily: 'monospace'
                  }}>
                    {timeRange} VIEW
                  </div>
                </div>

                <div style={{ height: '200px', display: 'flex', alignItems: 'flex-end', gap: '8px' }}>
                  {taskData.map((day, index) => (
                    <div key={index} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'flex-end',
                        gap: '2px',
                        height: '150px',
                        width: '100%'
                      }}>
                        <div style={{
                          flex: 1,
                          background: 'linear-gradient(to top, #4f46e5, #8b5cf6)',
                          borderTopLeftRadius: '4px',
                          borderTopRightRadius: '4px',
                          minHeight: '10px',
                          height: `${(day.completed / 15) * 100}%`,
                          transition: 'height 0.3s ease'
                        }}></div>
                        <div style={{
                          flex: 1,
                          background: 'linear-gradient(to top, #f59e0b, #fbbf24)',
                          borderTopLeftRadius: '4px',
                          borderTopRightRadius: '4px',
                          minHeight: '10px',
                          height: `${(day.pending / 15) * 100}%`,
                          transition: 'height 0.3s ease'
                        }}></div>
                      </div>
                      <div style={{
                        marginTop: '8px',
                        color: '#888888',
                        fontSize: '11px',
                        fontFamily: 'monospace',
                        textTransform: 'uppercase'
                      }}>
                        {day.day}
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '2rem',
                  marginTop: '1.5rem',
                  paddingTop: '1.5rem',
                  borderTop: '1px solid rgba(128, 128, 128, 0.2)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{
                      width: '12px',
                      height: '12px',
                      background: 'linear-gradient(135deg, #4f46e5, #8b5cf6)',
                      borderRadius: '2px'
                    }}></div>
                    <span style={{ color: '#888888', fontSize: '12px' }}>Completed</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{
                      width: '12px',
                      height: '12px',
                      background: 'linear-gradient(135deg, #f59e0b, #fbbf24)',
                      borderRadius: '2px'
                    }}></div>
                    <span style={{ color: '#888888', fontSize: '12px' }}>Pending</span>
                  </div>
                </div>
              </div>

              {/* Project Progress */}
              <div style={{
                background: '#1a1a1a',
                border: '1px solid rgba(128, 128, 128, 0.3)',
                borderRadius: '16px',
                padding: '1.5rem',
                animation: 'fadeInUp 0.6s ease-out 0.5s both'
              }} className="hover-lift">
                <h3 style={{
                  fontFamily: 'Orbitron, sans-serif',
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#ffffff',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  marginBottom: '1.5rem'
                }}>
                  PROJECT PROGRESS
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                  {projectData.map((project, index) => (
                    <div key={index} style={{ animation: `fadeInLeft 0.6s ease-out ${index * 0.1}s both` }}>
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '0.75rem'
                      }}>
                        <span style={{
                          color: '#ffffff',
                          fontSize: '14px',
                          fontWeight: '600',
                          fontFamily: 'monospace'
                        }}>
                          {project.name}
                        </span>
                        <span style={{
                          color: '#b0b0b0',
                          fontSize: '14px',
                          fontFamily: 'monospace'
                        }}>
                          {project.progress}%
                        </span>
                      </div>
                      <div style={{
                        width: '100%',
                        height: '8px',
                        background: 'rgba(128, 128, 128, 0.2)',
                        borderRadius: '4px',
                        overflow: 'hidden'
                      }}>
                        <div style={{
                          height: '100%',
                          width: `${project.progress}%`,
                          background: 'linear-gradient(90deg, #10b981, #34d399)',
                          borderRadius: '4px',
                          transition: 'width 0.6s ease-out'
                        }}></div>
                      </div>
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginTop: '0.5rem'
                      }}>
                        <span style={{
                          color: '#888888',
                          fontSize: '11px',
                          fontFamily: 'monospace'
                        }}>
                          {project.tasks.completed} COMPLETED
                        </span>
                        <span style={{
                          color: '#888888',
                          fontSize: '11px',
                          fontFamily: 'monospace'
                        }}>
                          {project.tasks.total} TOTAL
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Recent Activity - Terminal Style */}
            <div style={{
              background: '#1a1a1a',
              border: '1px solid rgba(128, 128, 128, 0.3)',
              borderRadius: '16px',
              padding: '1.5rem',
              animation: 'fadeInUp 0.6s ease-out 0.6s both'
            }} className="hover-lift">
              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '1.5rem'
              }}>
                <h3 style={{
                  fontFamily: 'Orbitron, sans-serif',
                  fontSize: '16px',
                  fontWeight: '600',
                  color: '#ffffff',
                  textTransform: 'uppercase',
                  letterSpacing: '1px'
                }}>
                  SYSTEM LOGS
                </h3>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <div style={{
                    width: '8px',
                    height: '8px',
                    background: '#10b981',
                    borderRadius: '50%',
                    animation: 'pulse 2s infinite'
                  }}></div>
                  <span style={{
                    color: '#888888',
                    fontSize: '12px',
                    fontFamily: 'monospace'
                  }}>
                    LIVE
                  </span>
                </div>
              </div>

              <div style={{
                background: '#0a0a0a',
                border: '1px solid rgba(128, 128, 128, 0.2)',
                borderRadius: '8px',
                padding: '1.5rem',
                fontFamily: 'monospace',
                fontSize: '14px',
                lineHeight: '1.8',
                maxHeight: '300px',
                overflowY: 'auto'
              }} className="terminal-scroll">
                <div style={{ color: '#10b981' }}>{'> INITIALIZING ANALYTICS MODULE...'}</div>
                <div style={{ color: '#10b981' }}>{'> LOADING NEURAL NETWORK DATA...'}</div>
                <div style={{ color: '#10b981' }}>{'> CONNECTED TO TASKFLOW AI CORE...'}</div>
                <br />

                {[
                  { action: 'TASK_COMPLETED', item: 'Review API documentation', time: '2 hours ago', color: '#4f46e5' },
                  { action: 'PROJECT_CREATED', item: 'Database Migration', time: '5 hours ago', color: '#f59e0b' },
                  { action: 'TASK_UPDATED', item: 'Fix authentication bug', time: '1 day ago', color: '#10b981' },
                  { action: 'COMMENT_ADDED', item: 'UI Redesign', time: '1 day ago', color: '#ec4899' },
                  { action: 'TASK_COMPLETED', item: 'Prepare presentation', time: '2 days ago', color: '#4f46e5' },
                  { action: 'PROJECT_UPDATED', item: 'Mobile App Development', time: '3 days ago', color: '#f59e0b' },
                  { action: 'DEADLINE_EXTENDED', item: 'Client Meeting Prep', time: '4 days ago', color: '#ef4444' }
                ].map((log, index) => (
                  <div key={index} style={{
                    marginBottom: '0.5rem',
                    animation: `fadeInLeft 0.6s ease-out ${index * 0.1}s both`
                  }}>
                    <span style={{ color: log.color }}>[{log.action}]</span>
                    <span style={{ color: '#b0b0b0', margin: '0 8px' }}>→</span>
                    <span style={{ color: '#ffffff' }}>{log.item}</span>
                    <span style={{ color: '#606060', marginLeft: '8px' }}>@{log.time}</span>
                  </div>
                ))}

                <br />
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ color: '#f59e0b' }}>{'> ANALYTICS_READY'}</span>
                  <div style={{
                    width: '8px',
                    height: '16px',
                    background: '#f59e0b',
                    animation: 'blink 0.7s infinite'
                  }}></div>
                </div>
              </div>

              {/* Status Bar */}
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginTop: '1.5rem',
                paddingTop: '1rem',
                borderTop: '1px solid rgba(128, 128, 128, 0.2)'
              }}>
                <div style={{ display: 'flex', gap: '12px' }}>
                  {[
                    { label: 'CPU', value: '42%', color: '#10b981' },
                    { label: 'MEM', value: '68%', color: '#f59e0b' },
                    { label: 'NET', value: '24%', color: '#4f46e5' }
                  ].map((stat, index) => (
                    <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <div style={{
                        width: '6px',
                        height: '6px',
                        background: stat.color,
                        borderRadius: '50%'
                      }}></div>
                      <span style={{
                        color: '#888888',
                        fontSize: '11px',
                        fontFamily: 'monospace'
                      }}>
                        {stat.label}: <span style={{ color: stat.color }}>{stat.value}</span>
                      </span>
                    </div>
                  ))}
                </div>
                <div style={{
                  color: '#606060',
                  fontSize: '11px',
                  fontFamily: 'monospace'
                }}>
                  TASKFLOW AI v2.4.1
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}