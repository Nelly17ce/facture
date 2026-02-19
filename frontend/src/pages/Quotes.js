import React, { useState, useEffect } from 'react';
import api, { quoteService, clientService } from '../services/api';

function Quotes() {
  const [quotes, setQuotes] = useState([]);
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [discount, setDiscount] = useState(0);
  const [discountType, setDiscountType] = useState('amount');
  const [taxRate, setTaxRate] = useState(0);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    clientId: '',
    quoteNumber: '',
    quoteDate: new Date().toISOString().split('T')[0],
    validUntil: '',
    items: [{ description: '', quantity: 1, unitPrice: 0, taxRate: 0 }],
    notes: '',
    currency: 'XOF',
    paymentTerms: '',
  });
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [quotesRes, clientsRes] = await Promise.all([
        quoteService.getAll(),
        clientService.getAll(),
      ]);
      setQuotes(quotesRes.data);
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

  // Calcul des totaux
  const calculateTotals = () => {
    let subtotal = 0;

    formData.items.forEach((item) => {
      const quantity = parseFloat(item.quantity) || 0;
      const unitPrice = parseFloat(item.unitPrice) || 0;
      const itemTotal = quantity * unitPrice;
      subtotal += itemTotal;
    });

    let discountAmount = 0;
    const discountValue = parseFloat(discount) || 0;
    if (discountType === 'percent') {
      discountAmount = (subtotal * discountValue) / 100;
    } else {
      discountAmount = discountValue;
    }

    const totalAfterDiscount = subtotal - discountAmount;
    const globalTaxRate = parseFloat(taxRate) || 0;
    const finalTax = totalAfterDiscount * (globalTaxRate / 100);
    const total = totalAfterDiscount + finalTax;

    return {
      subtotal,
      discount: discountAmount,
      taxBeforeDiscount: finalTax,
      totalTax: finalTax,
      total,
    };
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
          taxRate: parseFloat(taxRate) || 0
        })),
        discountAmount: calculateTotals().discount,
        totalAmount: calculateTotals().total,
        depositAmount: parseFloat(formData.paymentTerms) || 0,
      };
      if (editingId) {
        await quoteService.update(editingId, submissionData);
        setMessage('Devis mis à jour avec succès');
      } else {
        await quoteService.create(submissionData);
        setMessage('Devis créé avec succès');
      }
      resetForm();
      fetchData();
    } catch (error) {
      setMessage('');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr?')) {
      try {
        await quoteService.delete(id);
        setMessage('Devis supprimé avec succès');
        fetchData();
      } catch (error) {
        setMessage('Erreur lors de la suppression');
      }
    }
  };

  const handleEdit = (quote) => {
    setFormData({
      clientId: quote.clientId?._id || '',
      quoteNumber: quote.quoteNumber,
      quoteDate: quote.quoteDate.split('T')[0],
      validUntil: quote.validUntil ? quote.validUntil.split('T')[0] : '',
      items: quote.items,
      notes: quote.notes,
      currency: quote.currency,
      paymentTerms: quote.paymentTerms,
    });
    setDiscount(quote.discountAmount || 0);
    setDiscountType('amount');
    setTaxRate(quote.items.length > 0 ? quote.items[0].taxRate : 0);
    setEditingId(quote._id);
    setShowForm(true);
  };

  const handleValidate = async (id) => {
    if (window.confirm('Voulez-vous valider ce devis ?')) {
      try {
        await quoteService.updateStatus(id, 'accepted');
        setMessage('Devis validé avec succès');
        fetchData();
      } catch (error) {
        setMessage('Erreur lors de la validation');
      }
    }
  };

  const resetForm = () => {
    setFormData({
      clientId: '',
      quoteNumber: '',
      quoteDate: new Date().toISOString().split('T')[0],
      validUntil: '',
      items: [{ description: '', quantity: 1, unitPrice: 0, taxRate: 0 }],
      notes: '',
      currency: 'XOF',
      paymentTerms: '',
    });
    setDiscount(0);
    setDiscountType('amount');
    setTaxRate(0);
    setEditingId(null);
    setShowForm(false);
  };

  const handleDownloadPDF = async (quote) => {
    try {
      const response = await api.get(`/pdf/quote/${quote._id}`, {
        responseType: 'blob',
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `devis-${quote.quoteNumber}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      setMessage('Erreur lors du téléchargement du PDF');
    }
  };

  const totals = calculateTotals();

  if (loading) {
    return <div className="card"><p>Chargement...</p></div>;
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Gestion des Devis</h1>
        <button className="btn btn-success" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Annuler' : '+ Faire un devis'}
        </button>
      </div>

      {message && <div className="alert alert-success show">{message}</div>}

      {showForm && (
        <div className="card" style={{ marginBottom: '30px' }}>
          <h2 style={{ color: '#2c3e50', marginBottom: '20px' }}>{editingId ? 'Modifier le devis' : 'Faire un devis'}</h2>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '30px', alignItems: 'start' }}>
              {/* Colonne gauche - Formulaire */}
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '20px' }}>
                  <div className="form-group">
                    <label style={{ fontWeight: 'bold' }}>Nom de l'entreprise </label>
                    <select name="clientId" value={formData.clientId} onChange={handleInputChange} required style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #bdc3c7' }}>
                      <option value="">Sélectionner une entreprise</option>
                      {clients.map((client) => (
                        <option key={client._id} value={client._id}>
                          {client.companyName || client.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label style={{ fontWeight: 'bold' }}>Date du devis</label>
                    <input type="date" name="quoteDate" value={formData.quoteDate} onChange={handleInputChange} style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #bdc3c7', boxSizing: 'border-box' }} />
                  </div>
                </div>

                {/* Tableau des articles */}
                <h3 style={{ color: '#2c3e50', marginTop: '30px', marginBottom: '15px' }}>Articles</h3>
                <div style={{ overflowX: 'auto', marginBottom: '15px' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: '#fff' }}>
                    <thead>
                      <tr style={{ backgroundColor: '#34495e', color: 'white' }}>
                        <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #2c3e50' }}>Désignation</th>
                        <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #2c3e50', width: '80px' }}>Quantité</th>
                        <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #2c3e50', width: '100px' }}>Prix unit.</th>
                        <th style={{ padding: '12px', textAlign: 'right', borderBottom: '2px solid #2c3e50', width: '100px' }}>Montant</th>
                        <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #2c3e50', width: '40px' }}></th>
                      </tr>
                    </thead>
                    <tbody>
                      {formData.items.map((item, index) => {
                        const quantity = parseFloat(item.quantity) || 0;
                        const unitPrice = parseFloat(item.unitPrice) || 0;
                        const itemTotal = quantity * unitPrice;
                        return (
                          <tr key={index} style={{ borderBottom: '1px solid #ecf0f1' }}>
                            <td style={{ padding: '12px' }}>
                              <input
                                type="text"
                                placeholder="Description"
                                value={item.description}
                                onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                                required
                                style={{ width: '100%', padding: '6px', borderRadius: '4px', border: '1px solid #bdc3c7', boxSizing: 'border-box' }}
                              />
                            </td>
                            <td style={{ padding: '12px', textAlign: 'center' }}>
                              <input
                                type="number"
                                value={item.quantity}
                                onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                                min="0"
                                step="any"
                                style={{ width: '100%', padding: '6px', borderRadius: '4px', border: '1px solid #bdc3c7', textAlign: 'center', boxSizing: 'border-box' }}
                              />
                            </td>
                            <td style={{ padding: '12px', textAlign: 'center' }}>
                              <input
                                type="number"
                                value={item.unitPrice}
                                onChange={(e) => handleItemChange(index, 'unitPrice', e.target.value)}
                                min="0"
                                step="any"
                                style={{ width: '100%', padding: '6px', borderRadius: '4px', border: '1px solid #bdc3c7', textAlign: 'center', boxSizing: 'border-box' }}
                              />
                            </td>
                            <td style={{ padding: '12px', textAlign: 'right', fontWeight: 'bold' }}>
                              {itemTotal === 0 ? '0' : itemTotal.toFixed(2)} fcfa
                            </td>
                            <td style={{ padding: '12px', textAlign: 'center' }}>
                              <button
                                type="button"
                                onClick={() => removeItem(index)}
                                style={{
                                  backgroundColor: '#e74c3c',
                                  color: 'white',
                                  border: 'none',
                                  padding: '6px 8px',
                                  borderRadius: '4px',
                                  cursor: 'pointer',
                                }}
                              >
                                ×
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <button
                  type="button"
                  onClick={addItem}
                  style={{
                    backgroundColor: '#3498db',
                    color: 'white',
                    border: 'none',
                    padding: '8px 16px',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    marginBottom: '20px',
                  }}
                >
                  + Ajouter un article
                </button>

                {/* Modalités de paiement */}
                <div className="form-group" style={{ marginBottom: '20px' }}>
                  <label style={{ fontWeight: 'bold' }}>Modalités de paiement (%)</label>
                  <input
                    type="number"
                    name="paymentTerms"
                    value={formData.paymentTerms}
                    onChange={handleInputChange}
                    min="0"
                    step="any"
                    style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #bdc3c7', boxSizing: 'border-box' }}
                  />
                </div>

                {/* Remise */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 100px', gap: '10px', marginBottom: '20px' }}>
                  <div className="form-group">
                    <label style={{ fontWeight: 'bold' }}>Remise</label>
                    <input
                      type="number"
                      value={discount}
                      onChange={(e) => setDiscount(e.target.value)}
                      min="0"
                      step="any"
                      style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #bdc3c7', boxSizing: 'border-box' }}
                    />
                  </div>
                  <div className="form-group">
                    <label style={{ fontWeight: 'bold' }}>Type</label>
                    <select
                      value={discountType}
                      onChange={(e) => setDiscountType(e.target.value)}
                      style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #bdc3c7' }}
                    >
                      <option value="amount">fcfa</option>
                      <option value="percent">%</option>
                    </select>
                  </div>
                </div>

                {/* TVA */}
                <div className="form-group" style={{ marginBottom: '20px' }}>
                  <label style={{ fontWeight: 'bold' }}>TVA (%)</label>
                  <input
                    type="number"
                    value={taxRate}
                    onChange={(e) => setTaxRate(e.target.value)}
                    min="0"
                    step="any"
                    style={{ width: '100%', padding: '8px', borderRadius: '4px', border: '1px solid #bdc3c7', boxSizing: 'border-box' }}
                  />
                </div>

                {/* Remarque */}
                <div className="form-group" style={{ marginBottom: '20px' }}>
                  <label style={{ fontWeight: 'bold' }}>Remarque</label>
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleInputChange}
                    rows="4"
                    style={{
                      width: '100%',
                      padding: '8px',
                      borderRadius: '4px',
                      border: '1px solid #bdc3c7',
                      boxSizing: 'border-box',
                      fontFamily: 'Arial, sans-serif',
                    }}
                  />
                </div>
              </div>

              {/* Colonne droite - Panneau des totaux (sticky) */}
              <div style={{
                position: 'sticky',
                top: '20px',
                backgroundColor: '#f8f9fa',
                padding: '20px',
                borderRadius: '8px',
                border: '1px solid #e0e0e0',
                height: 'fit-content',
              }}>
                <h3 style={{ color: '#f39c12', marginBottom: '20px', textAlign: 'center', fontSize: '16px' }}>
                  Montant HT
                </h3>
                <div style={{ backgroundColor: 'white', padding: '15px', borderRadius: '6px', marginBottom: '20px', textAlign: 'center' }}>
                  <p style={{ fontSize: '28px', fontWeight: 'bold', color: '#2c3e50', margin: '0' }}>
                    {totals.subtotal === 0 ? '0' : totals.subtotal.toFixed(2)} fcfa
                  </p>
                </div>

                <div style={{ backgroundColor: 'white', padding: '15px', borderRadius: '6px' }}>
                  <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                    <span>Sous-total:</span>
                    <strong>{totals.subtotal === 0 ? '0' : totals.subtotal.toFixed(2)} fcfa</strong>
                  </div>
                  {totals.discount > 0 && (
                    <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#e74c3c' }}>
                      <span>Remise:</span>
                      <strong>-{totals.discount === 0 ? '0' : totals.discount.toFixed(2)} fcfa</strong>
                    </div>
                  )}
                  <div style={{ marginBottom: '12px', display: 'flex', justifyContent: 'space-between', fontSize: '14px', borderTop: '1px solid #ecf0f1', paddingTop: '12px' }}>
                    <span>TVA:</span>
                    <strong>{totals.totalTax === 0 ? '0' : totals.totalTax.toFixed(2)} fcfa</strong>
                  </div>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    color: '#f39c12',
                    borderTop: '2px solid #f39c12',
                    paddingTop: '12px',
                    marginBottom: '15px',
                  }}>
                    <span>MONTANT TOTAL:</span>
                    <span>{totals.total === 0 ? '0' : totals.total.toFixed(2)} fcfa</span>
                  </div>

                  <div style={{ borderTop: '1px solid #ecf0f1', paddingTop: '12px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px' }}>
                      <span>Acompte à payer ({formData.paymentTerms || 0}%):</span>
                      <strong>{((totals.total * (parseFloat(formData.paymentTerms) || 0)) / 100) === 0 ? '0' : ((totals.total * (parseFloat(formData.paymentTerms) || 0)) / 100).toFixed(2)} fcfa</strong>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  style={{
                    width: '100%',
                    padding: '12px',
                    marginTop: '20px',
                    backgroundColor: '#27ae60',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    fontSize: '16px',
                    fontWeight: 'bold',
                    cursor: 'pointer',
                  }}
                >
                  {editingId ? 'Mettre à jour' : 'Enregistrer'}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Liste des devis */}
      <div className="card">
        <h2 style={{ color: '#2c3e50', marginBottom: '20px' }}>Devis créés</h2>
        {quotes.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#95a5a6', padding: '30px' }}>Aucun devis créé pour le moment</p>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ backgroundColor: '#34495e', color: 'white' }}>
                <th style={{ padding: '12px', textAlign: 'left' }}>Numéro</th>
                <th style={{ padding: '12px', textAlign: 'left' }}>Nom de l'entreprise</th>
                <th style={{ padding: '12px', textAlign: 'right' }}>Montant</th>
                <th style={{ padding: '12px', textAlign: 'center' }}>Date</th>
                <th style={{ padding: '12px', textAlign: 'center' }}>Valide jusqu'au</th>
                <th style={{ padding: '12px', textAlign: 'center' }}>Statut</th>
                <th style={{ padding: '12px', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {quotes.map((quote) => (
                <tr key={quote._id} style={{ borderBottom: '1px solid #ecf0f1' }}>
                  <td style={{ padding: '12px' }}><strong>{quote.quoteNumber}</strong></td>
                  <td style={{ padding: '12px' }}>{quote.clientId?.companyName || quote.clientId?.name || 'N/A'}</td>
                  <td style={{ padding: '12px', textAlign: 'right' }}><strong>{(quote.totalAmount || 0) === 0 ? '0' : (quote.totalAmount || 0).toFixed(2)} fcfa</strong></td>
                  <td style={{ padding: '12px', textAlign: 'center' }}>{new Date(quote.quoteDate).toLocaleDateString('fr-FR')}</td>
                  <td style={{ padding: '12px', textAlign: 'center' }}>{new Date(quote.validUntil).toLocaleDateString('fr-FR')}</td>
                  <td style={{ padding: '12px', textAlign: 'center' }}>
                    <span style={{
                      backgroundColor: quote.status === 'accepted' ? '#27ae60' : quote.status === 'rejected' ? '#e74c3c' : '#3498db',
                      color: 'white',
                      padding: '4px 8px',
                      borderRadius: '4px',
                      fontSize: '12px',
                    }}>
                      {quote.status}
                    </span>
                  </td>
                  <td style={{ padding: '12px', textAlign: 'center' }}>
                    <button className="btn" onClick={() => handleEdit(quote)} style={{ marginRight: '5px', backgroundColor: '#f39c12', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}>
                      Modifier
                    </button>
                    <button className="btn btn-primary" onClick={() => handleDownloadPDF(quote)} style={{ marginRight: '5px' }}>
                      Télécharger
                    </button>
                    {quote.status !== 'accepted' && (
                      <button className="btn" onClick={() => handleValidate(quote._id)} style={{ marginRight: '5px', backgroundColor: '#27ae60', color: 'white', border: 'none', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer' }}>
                        Valider
                      </button>
                    )}
                    <button className="btn btn-danger" onClick={() => handleDelete(quote._id)}>
                      Supp.
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Quotes;
