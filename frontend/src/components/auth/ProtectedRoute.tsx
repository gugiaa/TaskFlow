import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { AppShell } from '../layout/AppShell';
import { TaskSkeleton } from '../ui/TaskSkeleton';

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <AppShell>
        <div className="py-6">
          <TaskSkeleton />
        </div>
      </AppShell>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}
