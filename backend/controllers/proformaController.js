import Proforma from '../models/Proforma.js';

const calculateTotals = (items) => {
  let subtotal = 0;
  let taxAmount = 0;

  items.forEach((item) => {
    const itemTotal = item.quantity * item.unitPrice;
    const itemTax = (itemTotal * item.taxRate) / 100;
    item.total = itemTotal + itemTax;
    subtotal += itemTotal;
    taxAmount += itemTax;
  });

  return { subtotal, taxAmount, totalAmount: subtotal + taxAmount };
};

export const getAllProformas = async (req, res) => {
  try {
    const proformas = await Proforma.find({ userId: req.userId })
      .populate('clientId', 'name email');
    res.json(proformas);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

export const getProformaById = async (req, res) => {
  try {
    const proforma = await Proforma.findOne({
      _id: req.params.id,
      userId: req.userId,
    }).populate('clientId');

    if (!proforma) {
      return res.status(404).json({ message: 'Proforma non trouvé' });
    }

    res.json(proforma);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

export const createProforma = async (req, res) => {
  try {
    const {
      clientId,
      proformaNumber,
      proformaDate,
      validUntil,
      items,
      notes,
      terms,
      currency,
      paymentTerms,
    } = req.body;

    if (!clientId || !proformaNumber || !items || items.length === 0) {
      return res.status(400).json({ message: 'Données requises manquantes' });
    }

    const { subtotal, taxAmount, totalAmount } = calculateTotals(items);

    const newProforma = new Proforma({
      userId: req.userId,
      clientId,
      proformaNumber,
      proformaDate,
      validUntil,
      items,
      notes,
      terms,
      currency,
      paymentTerms,
      subtotal,
      taxAmount,
      totalAmount,
    });

    await newProforma.save();
    await newProforma.populate('clientId');

    res.status(201).json(newProforma);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

export const updateProforma = async (req, res) => {
  try {
    const {
      clientId,
      proformaNumber,
      proformaDate,
      validUntil,
      items,
      notes,
      terms,
      status,
      currency,
      paymentTerms,
    } = req.body;

    const { subtotal, taxAmount, totalAmount } = calculateTotals(items || []);

    const proforma = await Proforma.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      {
        clientId,
        proformaNumber,
        proformaDate,
        validUntil,
        items,
        notes,
        terms,
        status,
        currency,
        paymentTerms,
        subtotal,
        taxAmount,
        totalAmount,
        updatedAt: Date.now(),
      },
      { new: true }
    ).populate('clientId');

    if (!proforma) {
      return res.status(404).json({ message: 'Proforma non trouvé' });
    }

    res.json(proforma);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

export const deleteProforma = async (req, res) => {
  try {
    const proforma = await Proforma.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!proforma) {
      return res.status(404).json({ message: 'Proforma non trouvé' });
    }

    res.json({ message: 'Proforma supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

export const updateProformaStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const proforma = await Proforma.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { status, updatedAt: Date.now() },
      { new: true }
    ).populate('clientId');

    if (!proforma) {
      return res.status(404).json({ message: 'Proforma non trouvé' });
    }

    res.json(proforma);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};
