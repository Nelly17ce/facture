import Invoice from '../models/Invoice.js';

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

export const getAllInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find({ userId: req.userId })
      .populate('clientId', 'name email');
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

export const getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      userId: req.userId,
    }).populate('clientId');

    if (!invoice) {
      return res.status(404).json({ message: 'Facture non trouvée' });
    }

    res.json(invoice);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

export const createInvoice = async (req, res) => {
  try {
    const {
      clientId,
      invoiceNumber,
      invoiceDate,
      dueDate,
      items,
      notes,
      currency,
      paymentMethod,
    } = req.body;

    if (!clientId || !invoiceNumber || !items || items.length === 0) {
      return res
        .status(400)
        .json({ message: 'Données requises manquantes' });
    }

    const { subtotal, taxAmount, totalAmount } = calculateTotals(items);

    const newInvoice = new Invoice({
      userId: req.userId,
      clientId,
      invoiceNumber,
      invoiceDate,
      dueDate,
      items,
      notes,
      currency,
      paymentMethod,
      subtotal,
      taxAmount,
      totalAmount,
    });

    await newInvoice.save();
    await newInvoice.populate('clientId');

    res.status(201).json(newInvoice);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

export const updateInvoice = async (req, res) => {
  try {
    const {
      clientId,
      invoiceNumber,
      invoiceDate,
      dueDate,
      items,
      notes,
      status,
      currency,
      paymentMethod,
    } = req.body;

    const { subtotal, taxAmount, totalAmount } = calculateTotals(items || []);

    const invoice = await Invoice.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      {
        clientId,
        invoiceNumber,
        invoiceDate,
        dueDate,
        items,
        notes,
        status,
        currency,
        paymentMethod,
        subtotal,
        taxAmount,
        totalAmount,
        updatedAt: Date.now(),
      },
      { new: true }
    ).populate('clientId');

    if (!invoice) {
      return res.status(404).json({ message: 'Facture non trouvée' });
    }

    res.json(invoice);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

export const deleteInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!invoice) {
      return res.status(404).json({ message: 'Facture non trouvée' });
    }

    res.json({ message: 'Facture supprimée avec succès' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

export const updateInvoiceStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const invoice = await Invoice.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { status, updatedAt: Date.now() },
      { new: true }
    ).populate('clientId');

    if (!invoice) {
      return res.status(404).json({ message: 'Facture non trouvée' });
    }

    res.json(invoice);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};
