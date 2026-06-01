import React from 'react';
import { useRoutes, Link, useLocation } from 'react-router-dom';
import ShowCreators from './pages/ShowCreators';
import AddCreator from './pages/AddCreator';
import ViewCreator from './pages/ViewCreator';
import EditCreator from './pages/EditCreator';
import { getDbMode, setDbMode } from './client';
import { Sparkles, PlusCircle, Compass, Database, Check } from 'lucide-react';

export default function App() {
  const location = useLocation();
  const dbMode = getDbMode();

  // Define routes
  const element = useRoutes([
    {
      path: '/',
      element: <ShowCreators />
    },
    {
      path: '/new',
      element: <AddCreator />
    },
    {
      path: '/view/:id',
      element: <ViewCreator />
    },
    {
      path: '/edit/:id',
      element: <EditCreator />
    }
  ]);

  const toggleDbMode = () => {
    const nextMode = dbMode === 'local' ? 'supabase' : 'local';
    setDbMode(nextMode);
  };

  return (
    <div className="app-shell">
      {/* Dynamic Background Glowing Blobs */}
      <div className="bg-glow-container" aria-hidden="true">
        <div className="bg-glow-blob blob-cyan"></div>
        <div className="bg-glow-blob blob-purple"></div>
      </div>

      {/* Global Navigation Header */}
      <header className="header-glass">
        <nav className="nav-container">
          <Link to="/" className="logo-link">
            <span className="logo-text">
              <Sparkles size={24} style={{ color: 'hsl(var(--primary))' }} />
              Creatorverse
            </span>
          </Link>

          <div className="nav-actions">
            {/* Database Mode Switcher Badge */}
            <button 
              onClick={toggleDbMode} 
              className="btn btn-secondary btn-sm"
              title="Click to toggle Database Mode"
              style={{
                background: dbMode === 'local' 
                  ? 'rgba(59, 130, 246, 0.1)' 
                  : 'rgba(0, 221, 255, 0.1)',
                borderColor: dbMode === 'local' 
                  ? 'rgba(59, 130, 246, 0.4)' 
                  : 'rgba(0, 221, 255, 0.4)',
                color: dbMode === 'local' ? '#93c5fd' : 'hsl(var(--primary))',
                fontSize: '0.8rem',
                padding: '0.5rem 0.85rem'
              }}
            >
              <Database size={12} />
              <span>
                {dbMode === 'local' ? 'Mode: 💾 Local Data' : 'Mode: 🌐 Supabase Live'}
              </span>
            </button>

            {location.pathname !== '/' && (
              <Link to="/" className="btn btn-secondary btn-sm" style={{ display: 'inline-flex', padding: '0.6rem 1rem' }}>
                <Compass size={16} />
                <span>Explore Portal</span>
              </Link>
            )}
            
            {location.pathname !== '/new' && (
              <Link to="/new" className="btn btn-primary btn-sm" style={{ display: 'inline-flex', padding: '0.6rem 1rem' }}>
                <PlusCircle size={16} />
                <span>Add Creator</span>
              </Link>
            )}
          </div>
        </nav>
      </header>

      {/* Main Content Area with Route rendering */}
      <main className="main-content">
        {element}
      </main>
    </div>
  );
}
