import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';

function Layout({ handleLogout }) {
  const location = useLocation();

  return (
    <div className="app-container">
      <aside className="sidebar">
        <h1>Gestion Factures</h1>
        <nav>
          <ul>
            <li>
              <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
                📊 Tableau de bord
              </Link>
            </li>
            <li>
              <Link to="/clients" className={location.pathname === '/clients' ? 'active' : ''}>
                👥 Clients
              </Link>
            </li>
            <li>
              <Link to="/quotes" className={location.pathname === '/quotes' ? 'active' : ''}>
                📋 Devis
              </Link>
            </li>
            <li>
              <Link to="/invoices" className={location.pathname === '/invoices' ? 'active' : ''}>
                📄 Factures
              </Link>
            </li>
            <li>
              <Link to="/delivery-notes" className={location.pathname === '/delivery-notes' ? 'active' : ''}>
                📦 Bordereaux de livraison
              </Link>
            </li>
            <li>
              <Link to="/proformas" className={location.pathname === '/proformas' ? 'active' : ''}>
                📑 Proformas
              </Link>
            </li>
          </ul>
        </nav>
      </aside>

      <div className="main-content">
        <header className="header">
          <h2>Gestion des Factures</h2>
          <button className="logout-btn" onClick={handleLogout}>
            Déconnexion
          </button>
        </header>

        <main className="content">
          <div className="container">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

export default Layout;
