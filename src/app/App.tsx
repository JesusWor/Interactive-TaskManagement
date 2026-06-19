// MARKER-MAKE-KIT-INVOKED
import { useState } from 'react'
import { AppProvider, useApp } from './context/AppContext'
import { LoginPage } from './components/auth/LoginPage'
import { Sidebar } from './components/layout/Sidebar'
import { Header } from './components/layout/Header'
import { Dashboard } from './components/dashboard/Dashboard'
import { TaskListView } from './components/tasks/TaskListView'
import { TaskBoardView } from './components/tasks/TaskBoardView'
import { CalendarView } from './components/tasks/CalendarView'
import { TaskDetail } from './components/tasks/TaskDetail'
import { CreateTaskModal } from './components/tasks/CreateTaskModal'
import { MyTasksView } from './components/tasks/MyTasksView'
import { Toaster } from 'sonner'

function AppContent() {
  const { state } = useApp()
  const { isAuthenticated, currentPage, viewMode, selectedTaskId, selectedProjectId, sidebarCollapsed } = state
  const [showCreateTask, setShowCreateTask] = useState(false)

  if (!isAuthenticated) return <LoginPage />

  const renderMainContent = () => {
    if (currentPage === 'dashboard') {
      return <Dashboard />
    }
    if (currentPage === 'my-tasks') {
      return <MyTasksView onCreateTask={() => setShowCreateTask(true)} />
    }
    // tasks page or project selected
    if (viewMode === 'board') {
      return <TaskBoardView onCreateTask={() => setShowCreateTask(true)} />
    }
    if (viewMode === 'calendar') {
      return <CalendarView />
    }
    return <TaskListView onCreateTask={() => setShowCreateTask(true)} />
  }

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--background)' }}>
      {/* Sidebar */}
      {!sidebarCollapsed && <Sidebar />}

      {/* Main area */}
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Header onCreateTask={() => setShowCreateTask(true)} />
        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* Content */}
          <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
            {renderMainContent()}
          </div>

          {/* Task detail panel */}
          {selectedTaskId && (
            <TaskDetail />
          )}
        </div>
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarCollapsed && (
        <div
          className="fixed top-0 left-0 h-full z-40"
          style={{ transform: 'none' }}
        >
          {/* collapsed sidebar is in the Sidebar component as icon rail */}
        </div>
      )}

      {/* Create task modal */}
      {showCreateTask && (
        <CreateTaskModal
          onClose={() => setShowCreateTask(false)}
          defaultProjectId={selectedProjectId}
        />
      )}

      <Toaster
        position="bottom-right"
        toastOptions={{
          style: {
            background: 'var(--card)',
            border: '1px solid var(--border)',
            color: 'var(--foreground)',
            fontSize: '13px',
          },
        }}
      />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  )
}
