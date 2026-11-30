  import { useAuth } from '../context/AuthContext';
  import { StackRoutes } from './stack.routes';
  import { TabRoutes } from './tab.routes';

  export function Routes() {
    const { user, loading } = useAuth();

    if (loading) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-400 text-sm">
          Carregando sessão...
        </div>
      );
    }

    return user ? <TabRoutes /> : <StackRoutes />;
  }

  export default Routes;