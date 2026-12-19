import React, { useState, useCallback } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import ApplicationForm from './components/ApplicationForm';
import ApplicationDetailModal from './components/ApplicationDetailModal';
import ToastContainer from './components/ToastContainer';
import Dashboard from './pages/Dashboard';
import Applications from './pages/Applications';
import Analytics from './pages/Analytics';
import NotFound from './pages/NotFound';
import { applicationService, extractErrorMessage } from './services/api';
import { useToast } from './hooks/useToast';

const PAGE_HEADERS = {
  '/': {
    title: 'Dashboard',
    subtitle: 'Real-time overview of your job & internship search',
  },
  '/applications': {
    title: 'Applications',
    subtitle: 'Search, filter, update, and manage all submitted roles',
  },
  '/analytics': {
    title: 'Analytics',
    subtitle: 'Conversion rates, employment mix, and monthly trends',
  },
};

export default function App() {
  const location = useLocation();
  const { toasts, showToast, removeToast } = useToast();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingApp, setEditingApp] = useState(null);
  const [viewingApp, setViewingApp] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formServerError, setFormServerError] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  const triggerRefresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const handleOpenAdd = () => {
    setEditingApp(null);
    setFormServerError('');
    setFormOpen(true);
  };

  const handleOpenEdit = (app) => {
    setEditingApp(app);
    setFormServerError('');
    setFormOpen(true);
  };

  const handleCloseForm = () => {
    if (submitting) return;
    setFormOpen(false);
    setEditingApp(null);
    setFormServerError('');
  };

  const handleFormSubmit = async (payload) => {
    setSubmitting(true);
    setFormServerError('');
    try {
      if (editingApp?._id) {
        await applicationService.update(editingApp._id, payload);
        showToast('Application updated successfully', 'success');
      } else {
        await applicationService.create(payload);
        showToast('Application added successfully', 'success');
      }
      setFormOpen(false);
      setEditingApp(null);
      triggerRefresh();
    } catch (err) {
      const msg = extractErrorMessage(err);
      setFormServerError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const headerMeta = PAGE_HEADERS[location.pathname] || {
    title: 'InternTrack',
    subtitle: 'Job & Internship Application Tracker',
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
        <Navbar
          title={headerMeta.title}
          subtitle={headerMeta.subtitle}
          onMenuClick={() => setSidebarOpen(true)}
          onAddClick={handleOpenAdd}
        />

        <main className="flex-1 p-4 sm:p-6 max-w-7xl w-full mx-auto">
          <Routes>
            <Route
              path="/"
              element={
                <Dashboard
                  refreshKey={refreshKey}
                  onOpenAdd={handleOpenAdd}
                  onViewApplication={setViewingApp}
                />
              }
            />
            <Route
              path="/applications"
              element={
                <Applications
                  refreshKey={refreshKey}
                  onOpenAdd={handleOpenAdd}
                  onEditApplication={handleOpenEdit}
                  onViewApplication={setViewingApp}
                  onNotify={showToast}
                  onDataMutated={triggerRefresh}
                />
              }
            />
            <Route
              path="/analytics"
              element={
                <Analytics
                  refreshKey={refreshKey}
                  onOpenAdd={handleOpenAdd}
                />
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>

      <ApplicationForm
        isOpen={formOpen}
        initialData={editingApp}
        onClose={handleCloseForm}
        onSubmit={handleFormSubmit}
        submitting={submitting}
        serverError={formServerError}
      />

      <ApplicationDetailModal
        application={viewingApp}
        onClose={() => setViewingApp(null)}
        onEdit={handleOpenEdit}
      />

      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}
