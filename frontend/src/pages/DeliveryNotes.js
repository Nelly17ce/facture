import React, { useState, useEffect } from 'react';
import api, { deliveryNoteService, clientService } from '../services/api';

function DeliveryNotes() {
  const [deliveryNotes, setDeliveryNotes] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    clientId: '',
    deliveryNoteNumber: '',
    deliveryDate: new Date().toISOString().split('T')[0],
    expectedDeliveryDate: '',
    items: [{ description: '', quantity: 1 }],
    deliveryAddress: {},
    carrier: '',
    trackingNumber: '',
    recipientName: '',
    notes: '',
  });
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [notesRes, clientsRes] = await Promise.all([
        deliveryNoteService.getAll(),
        clientService.getAll(),
      ]);
      setDeliveryNotes(notesRes.data);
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
      items: [...formData.items, { description: '', quantity: 1 }],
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
      await deliveryNoteService.create(formData);
      setMessage('Bordereau de livraison créé avec succès');
      resetForm();
      fetchData();
    } catch (error) {
      setMessage('');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr?')) {
      try {
        await deliveryNoteService.delete(id);
        setMessage('Bordereau de livraison supprimé avec succès');
        fetchData();
      } catch (error) {
        setMessage('Erreur lors de la suppression');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      clientId: '',
      deliveryNoteNumber: '',
      deliveryDate: new Date().toISOString().split('T')[0],
      expectedDeliveryDate: '',
      items: [{ description: '', quantity: 1 }],
      deliveryAddress: {},
      carrier: '',
      trackingNumber: '',
      recipientName: '',
      notes: '',
    });
    setShowForm(false);
  };

  const handleDownloadPDF = async (note) => {
    try {
      const response = await api.get(`/pdf/delivery-note/${note._id}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `bordereau-${note.deliveryNoteNumber}.pdf`);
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
      <h1>Gestion des Bordereaux de Livraison</h1>
      {message && <div className="alert alert-success show">{message}</div>}
      
      <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
        {showForm ? 'Annuler' : '+ Ajouter un bordereau'}
      </button>

      {showForm && (
        <div className="card" style={{ marginTop: '20px' }}>
          <h3>Ajouter un bordereau de livraison</h3>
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
                <label>Numéro de bordereau</label>
                <input type="text" name="deliveryNoteNumber" value={formData.deliveryNoteNumber} onChange={handleInputChange} required />
              </div>
              <div className="form-group">
                <label>Date de livraison</label>
                <input type="date" name="deliveryDate" value={formData.deliveryDate} onChange={handleInputChange} />
              </div>
              <div className="form-group">
                <label>Date de livraison prévue</label>
                <input type="date" name="expectedDeliveryDate" value={formData.expectedDeliveryDate} onChange={handleInputChange} />
              </div>
              <div className="form-group">
                <label>Transporteur</label>
                <input type="text" name="carrier" value={formData.carrier} onChange={handleInputChange} />
              </div>
              <div className="form-group">
                <label>Numéro de suivi</label>
                <input type="text" name="trackingNumber" value={formData.trackingNumber} onChange={handleInputChange} />
              </div>
              <div className="form-group">
                <label>Nom du destinataire</label>
                <input type="text" name="recipientName" value={formData.recipientName} onChange={handleInputChange} />
              </div>
            </div>

            <h4 style={{ marginTop: '20px' }}>Articles</h4>
            {formData.items.map((item, index) => (
              <div key={index} style={{ backgroundColor: '#f5f5f5', padding: '15px', marginBottom: '10px', borderRadius: '5px', display: 'grid', gridTemplateColumns: '2fr 1fr auto', gap: '10px', alignItems: 'end' }}>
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
                  onChange={(e) => handleItemChange(index, 'quantity', parseFloat(e.target.value))}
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
              <th>Date</th>
              <th>Transporteur</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {deliveryNotes.map((note) => (
              <tr key={note._id}>
                <td>{note.deliveryNoteNumber}</td>
                <td>{note.clientId?.name || 'N/A'}</td>
                <td>{new Date(note.deliveryDate).toLocaleDateString()}</td>
                <td>{note.carrier || '-'}</td>
                <td>
                  <span className={`status-badge status-${note.status}`}>
                    {note.status}
                  </span>
                </td>
                <td>
                  <div className="action-buttons">
                    <button className="btn btn-primary" onClick={() => handleDownloadPDF(note)}>
                      PDF
                    </button>
                    <button className="btn btn-danger" onClick={() => handleDelete(note._id)}>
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

export default DeliveryNotes;
