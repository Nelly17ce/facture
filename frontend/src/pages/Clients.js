import React, { useState, useEffect } from 'react';
import { clientService } from '../services/api';

function Clients() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    companyName: '',
    address: {},
  });
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    try {
      const response = await clientService.getAll();
      setClients(response.data);
    } catch (error) {
      console.error("Erreur lors du chargement des clients:", error);
      setMessage('Impossible de charger la liste des clients');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await clientService.update(editingId, formData);
        setMessage('Client mis à jour avec succès');
      } else {
        await clientService.create(formData);
        setMessage('Client créé avec succès');
      }
      resetForm();
      fetchClients();
    } catch (error) {
      console.error("Erreur lors de la sauvegarde:", error);
      setMessage(error.response?.data?.message || 'Erreur lors de la sauvegarde');
    }
  };

  const handleEdit = (client) => {
    setFormData(client);
    setEditingId(client._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr?')) {
      try {
        await clientService.delete(id);
        setMessage('Client supprimé avec succès');
        fetchClients();
      } catch (error) {
        setMessage('Erreur lors de la suppression');
      }
    }
  };

  const resetForm = () => {
    setFormData({ name: '', email: '', phone: '', companyName: '', address: {} });
    setEditingId(null);
    setShowForm(false);
  };

  if (loading) {
    return <div className="card"><p>Chargement...</p></div>;
  }

  return (
    <div>
      <h1>Gestion des Clients</h1>
      {message && <div className="alert alert-success show">{message}</div>}
      
      <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
        {showForm ? 'Annuler' : '+ Ajouter un client'}
      </button>

      {showForm && (
        <div className="card" style={{ marginTop: '20px' }}>
          <h3>{editingId ? 'Modifier le client' : 'Ajouter un client'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Nom</label>
              <input type="text" name="name" value={formData.name} onChange={handleInputChange} required />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" name="email" value={formData.email} onChange={handleInputChange} required />
            </div>
            <div className="form-group">
              <label>Téléphone</label>
              <input type="text" name="phone" value={formData.phone} onChange={handleInputChange} />
            </div>
            <div className="form-group">
              <label>Nom de l'entreprise</label>
              <input type="text" name="companyName" value={formData.companyName} onChange={handleInputChange} />
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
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
              <th>Nom</th>
              <th>Email</th>
              <th>Téléphone</th>
              <th>Entreprise</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {clients.map((client) => (
              <tr key={client._id}>
                <td>{client.name}</td>
                <td>{client.email}</td>
                <td>{client.phone || '-'}</td>
                <td>{client.companyName || '-'}</td>
                <td>
                  <div className="action-buttons">
                    <button className="btn btn-primary" onClick={() => handleEdit(client)}>
                      Modifier
                    </button>
                    <button className="btn btn-danger" onClick={() => handleDelete(client._id)}>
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

export default Clients;
