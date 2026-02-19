import React, { useState, useEffect } from 'react';
import api, { proformaService, clientService } from '../services/api';

function Proformas() {
  const [proformas, setProformas] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    clientId: '',
    proformaNumber: '',
    proformaDate: new Date().toISOString().split('T')[0],
    validUntil: '',
    items: [{ description: '', quantity: 1, unitPrice: 0, taxRate: 0 }],
    notes: '',
    paymentTerms: '',
    currency: 'XOF',
  });
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [proformasRes, clientsRes] = await Promise.all([
        proformaService.getAll(),
        clientService.getAll(),
      ]);
      setProformas(proformasRes.data);
      setClients(clientsRes.data);
    } catch (error) {
      setMessage('Erreur lors du chargement');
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
      await proformaService.create(submissionData);
      setMessage('Proforma créé avec succès');
      resetForm();
      fetchData();
    } catch (error) {
      setMessage('Erreur lors de la sauvegarde');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr?')) {
      try {
        await proformaService.delete(id);
        setMessage('Proforma supprimé avec succès');
        fetchData();
      } catch (error) {
        setMessage('Erreur lors de la suppression');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      clientId: '',
      proformaNumber: '',
      proformaDate: new Date().toISOString().split('T')[0],
      validUntil: '',
      items: [{ description: '', quantity: 1, unitPrice: 0, taxRate: 0 }],
      notes: '',
      paymentTerms: '',
      currency: 'XOF',
    });
    setShowForm(false);
  };

  const handleDownloadPDF = async (proforma) => {
    try {
      const response = await api.get(`/pdf/proforma/${proforma._id}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `proforma-${proforma.proformaNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      setMessage('Erreur lors du téléchargement du PDF');
    }
  };

  if (loading) {
    return <div className="card"><p>Chargement...</p></div>;
  }

  return (
    <div>
      <h1>Gestion des Proformas</h1>
      {message && <div className="alert alert-success show">{message}</div>}
      
      <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
        {showForm ? 'Annuler' : '+ Ajouter un proforma'}
      </button>

      {showForm && (
        <div className="card" style={{ marginTop: '20px' }}>
          <h3>Ajouter un proforma</h3>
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
                <label>Numéro de proforma</label>
                <input type="text" name="proformaNumber" value={formData.proformaNumber} onChange={handleInputChange} required />
              </div>
              <div className="form-group">
                <label>Date du proforma</label>
                <input type="date" name="proformaDate" value={formData.proformaDate} onChange={handleInputChange} />
              </div>
              <div className="form-group">
                <label>Valide jusqu'au</label>
                <input type="date" name="validUntil" value={formData.validUntil} onChange={handleInputChange} required />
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
              <label>Conditions de paiement</label>
              <input type="text" name="paymentTerms" value={formData.paymentTerms} onChange={handleInputChange} />
            </div>
            <div className="form-group">
              <label>Notes</label>
              <textarea name="notes" value={formData.notes} onChange={handleInputChange} />
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
              <button type="submit" className="btn btn-success">
                Créer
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
              <th>Valide jusqu'au</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {proformas.map((proforma) => (
              <tr key={proforma._id}>
                <td>{proforma.proformaNumber}</td>
                <td>{proforma.clientId?.name || 'N/A'}</td>
                <td>{proforma.totalAmount} {proforma.currency}</td>
                <td>{new Date(proforma.proformaDate).toLocaleDateString()}</td>
                <td>{new Date(proforma.validUntil).toLocaleDateString()}</td>
                <td>
                  <span className={`status-badge status-${proforma.status}`}>
                    {proforma.status}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    <button className="btn btn-primary" onClick={() => handleDownloadPDF(proforma)}>
                      PDF
                    </button>
                    <button className="btn btn-danger" onClick={() => handleDelete(proforma._id)}>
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

export default Proformas;
