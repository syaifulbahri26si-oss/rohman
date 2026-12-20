import { useState } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { CampusProvider, useCampus } from './context/CampusContext';
import { Sidebar } from './components/layout/Sidebar';
import { Navbar } from './components/layout/Navbar';
import { DashboardView } from './components/views/DashboardView';
import { TasksView } from './components/views/TasksView';
import { CalendarView } from './components/views/CalendarView';
import { CoursesView } from './components/views/CoursesView';
import { StatsView } from './components/views/StatsView';
import { SettingsView } from './components/views/SettingsView';
import { ButtonCustomizationView } from './components/views/ButtonCustomizationView';
import { TaskFormModal } from './components/modals/TaskFormModal';
import { TaskDetailModal } from './components/modals/TaskDetailModal';
import { CourseFormModal } from './components/modals/CourseFormModal';
import { ConfirmModal } from './components/modals/ConfirmModal';
import { ToastContainer } from './components/common/ToastContainer';
import { OfflineIndicator } from './components/common/OfflineIndicator';

function CampusShell() {
  const { activePage } = useCampus();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderPage = () => {
    switch (activePage) {
      case 'tasks':
        return <TasksView key="tasks" />;
      case 'calendar':
        return <CalendarView key="calendar" />;
      case 'courses':
        return <CoursesView key="courses" />;
      case 'stats':
        return <StatsView key="stats" />;
      case 'settings':
        return <SettingsView key="settings" />;
      case 'buttons':
        return <ButtonCustomizationView key="buttons" />;
      case 'dashboard':
      default:
        return <DashboardView key="dashboard" />;
    }
  };

  return (
    <div className="min-h-screen flex bg-[#f4f6fa] dark:bg-[#091120] text-slate-900 dark:text-slate-100 transition-colors">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-[1380px] w-full mx-auto">
          {renderPage()}
        </main>

        <footer className="mt-auto border-t border-slate-200/70 dark:border-slate-800/70 px-6 py-4 text-center sm:text-left">
          <p className="text-xs text-slate-400 dark:text-slate-500">
            CampusTask · Pengelola Tugas &amp; Jadwal Akademik Mahasiswa
          </p>
        </footer>
      </div>

      {/* Interactive Modals & Toasts */}
      <TaskFormModal />
      <TaskDetailModal />
      <CourseFormModal />
      <ConfirmModal />
      <ToastContainer />
      <OfflineIndicator />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CampusProvider>
        <CampusShell />
      </CampusProvider>
    </ErrorBoundary>
  );
}
