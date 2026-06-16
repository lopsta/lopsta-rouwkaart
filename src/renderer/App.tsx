import { useEffect } from 'react';
import { Navigate, RouterProvider, createHashRouter } from 'react-router-dom';
import { useAppDispatch } from './app/hooks';
import { loadInitialData } from './features/addressesSlice';
import { AppShell } from './components/AppShell';
import { FirstRunDialog } from './components/FirstRunDialog';
import { DashboardPage } from './pages/DashboardPage';
import { EditPage } from './pages/EditPage';
import { HomePage } from './pages/HomePage';
import { LabelsPage } from './pages/LabelsPage';
import { SettingsPage } from './pages/SettingsPage';

const router = createHashRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'edit', element: <EditPage /> },
      { path: 'labels', element: <LabelsPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: '*', element: <Navigate to="/" replace /> }
    ]
  }
]);

export function App() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    void dispatch(loadInitialData());
  }, [dispatch]);

  return (
    <>
      <RouterProvider router={router} />
      <FirstRunDialog />
    </>
  );
}
