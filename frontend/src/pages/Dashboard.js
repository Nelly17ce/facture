import React, { useState, useEffect } from 'react';
import { invoiceService, quoteService, proformaService, deliveryNoteService } from '../services/api';

function Dashboard() {
  const [stats, setStats] = useState({
    totalInvoices: 0,
    totalQuotes: 0,
    totalProformas: 0,
    totalDeliveryNotes: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [invoices, quotes, proformas, deliveryNotes] = await Promise.all([
          invoiceService.getAll(),
          quoteService.getAll(),
          proformaService.getAll(),
          deliveryNoteService.getAll(),
        ]);

        setStats({
          totalInvoices: invoices.data.length,
          totalQuotes: quotes.data.length,
          totalProformas: proformas.data.length,
          totalDeliveryNotes: deliveryNotes.data.length,
        });
      } catch (error) {
        console.error('Erreur lors du chargement des statistiques:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return <div className="card"><p>Chargement...</p></div>;
  }

  return (
    <div>
      <h1>Tableau de bord</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginTop: '20px' }}>
        <div className="card" style={{ textAlign: 'center' }}>
          <h3>📄 Factures</h3>
          <p style={{ fontSize: '32px', margin: '20px 0', color: '#3498db' }}>{stats.totalInvoices}</p>
          <p style={{ color: '#7f8c8d' }}>Total des factures</p>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <h3>📋 Devis</h3>
          <p style={{ fontSize: '32px', margin: '20px 0', color: '#f39c12' }}>{stats.totalQuotes}</p>
          <p style={{ color: '#7f8c8d' }}>Total des devis</p>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <h3>📑 Proformas</h3>
          <p style={{ fontSize: '32px', margin: '20px 0', color: '#9b59b6' }}>{stats.totalProformas}</p>
          <p style={{ color: '#7f8c8d' }}>Total des proformas</p>
        </div>
        <div className="card" style={{ textAlign: 'center' }}>
          <h3>📦 Bordereaux</h3>
          <p style={{ fontSize: '32px', margin: '20px 0', color: '#1abc9c' }}>{stats.totalDeliveryNotes}</p>
          <p style={{ color: '#7f8c8d' }}>Total des bordereaux</p>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
