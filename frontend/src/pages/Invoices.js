import React, { useState, useEffect } from 'react';
import api, { invoiceService, clientService } from '../services/api';

function Invoices() {
  const [invoices, setInvoices] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    clientId: '',
    invoiceNumber: '',
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    items: [{ description: '', quantity: 1, unitPrice: 0, taxRate: 0 }],
    notes: '',
    currency: 'XOF',
  });
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [invoicesRes, clientsRes] = await Promise.all([
        invoiceService.getAll(),
        clientService.getAll(),
      ]);
      setInvoices(invoicesRes.data);
      setClients(clientsRes.data);
    } catch (error) {
      setMessage('');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setFormData({ ...formData, items: newItems });
  };

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { description: '', quantity: 1, unitPrice: 0, taxRate: 0 }],
    });
  };

  const removeItem = (index) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const submissionData = {
        ...formData,
        items: formData.items.map(item => ({
          ...item,
          quantity: parseFloat(item.quantity) || 0,
          unitPrice: parseFloat(item.unitPrice) || 0,
          taxRate: parseFloat(item.taxRate) || 0
        }))
      };
      if (editingId) {
        await invoiceService.update(editingId, submissionData);
        setMessage('Facture mise à jour avec succès');
      } else {
        await invoiceService.create(submissionData);
        setMessage('Facture créée avec succès');
      }
      resetForm();
      fetchData();
    } catch (error) {
      setMessage('Erreur lors de la sauvegarde');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr?')) {
      try {
        await invoiceService.delete(id);
        setMessage('Facture supprimée avec succès');
        fetchData();
      } catch (error) {
        setMessage('Erreur lors de la suppression');
      }
    }
  };

  const handleDownloadPDF = async (invoice) => {
    try {
      const response = await api.get(`/pdf/invoice/${invoice._id}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `facture-${invoice.invoiceNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      setMessage('Erreur lors du téléchargement du PDF');
    }
  };

  const resetForm = () => {
    setFormData({
      clientId: '',
      invoiceNumber: '',
      invoiceDate: new Date().toISOString().split('T')[0],
      dueDate: '',
      items: [{ description: '', quantity: 1, unitPrice: 0, taxRate: 0 }],
      notes: '',
      currency: 'XOF',
    });
    setEditingId(null);
    setShowForm(false);
  };

  if (loading) {
    return <div className="card"><p>Chargement...</p></div>;
  }

  return (
    <div>
      <h1>Gestion des Factures</h1>
      {message && <div className="alert alert-success show">{message}</div>}
      
      <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
        {showForm ? 'Annuler' : '+ Ajouter une facture'}
      </button>

      {showForm && (
        <div className="card" style={{ marginTop: '20px' }}>
          <h3>{editingId ? 'Modifier la facture' : 'Ajouter une facture'}</h3>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div className="form-group">
                <label>Client</label>
                <select name="clientId" value={formData.clientId} onChange={handleInputChange} required>
                  <option value="">Sélectionner un client</option>
                  {clients.map((client) => (
                    <option key={client._id} value={client._id}>
                      {client.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Numéro de facture</label>
                <input type="text" name="invoiceNumber" value={formData.invoiceNumber} onChange={handleInputChange} required />
              </div>
              <div className="form-group">
                <label>Date de facture</label>
                <input type="date" name="invoiceDate" value={formData.invoiceDate} onChange={handleInputChange} />
              </div>
              <div className="form-group">
                <label>Date d'échéance</label>
                <input type="date" name="dueDate" value={formData.dueDate} onChange={handleInputChange} required />
              </div>
            </div>

            <h4 style={{ marginTop: '20px' }}>Articles</h4>
            {formData.items.map((item, index) => (
              <div key={index} style={{ backgroundColor: '#f5f5f5', padding: '15px', marginBottom: '10px', borderRadius: '5px', display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr auto', gap: '10px', alignItems: 'end' }}>
                <input
                  type="text"
                  placeholder="Description"
                  value={item.description}
                  onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                  required
                />
                <input
                  type="number"
                  placeholder="Quantité"
                  value={item.quantity}
                  onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                  step="any"
                />
                <input
                  type="number"
                  placeholder="Prix unitaire"
                  value={item.unitPrice}
                  onChange={(e) => handleItemChange(index, 'unitPrice', e.target.value)}
                  step="any"
                />
                <input
                  type="number"
                  placeholder="Taxe %"
                  value={item.taxRate}
                  onChange={(e) => handleItemChange(index, 'taxRate', e.target.value)}
                  step="any"
                />
                <button type="button" className="btn btn-danger" onClick={() => removeItem(index)}>
                  Supprimer
                </button>
              </div>
            ))}
            <button type="button" className="btn btn-secondary" onClick={addItem}>
              + Ajouter un article
            </button>

            <div className="form-group" style={{ marginTop: '20px' }}>
              <label>Notes</label>
              <textarea name="notes" value={formData.notes} onChange={handleInputChange} />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button type="submit" className="btn btn-success">
                {editingId ? 'Modifier' : 'Créer'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card" style={{ marginTop: '20px' }}>
        <table>
          <thead>
            <tr>
              <th>Numéro</th>
              <th>Client</th>
              <th>Montant</th>
              <th>Date</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((invoice) => (
              <tr key={invoice._id}>
                <td>{invoice.invoiceNumber}</td>
                <td>{invoice.clientId?.name || 'N/A'}</td>
                <td>{invoice.totalAmount} {invoice.currency}</td>
                <td>{new Date(invoice.invoiceDate).toLocaleDateString()}</td>
                <td>
                  <span className={`status-badge status-${invoice.status}`}>
                    {invoice.status}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    <button className="btn btn-primary" onClick={() => handleDownloadPDF(invoice)}>
                      PDF
                    </button>
                    <button className="btn btn-danger" onClick={() => handleDelete(invoice._id)}>
                      Supprimer
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Invoices;
