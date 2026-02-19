import Quote from '../models/Quote.js';
import Invoice from '../models/Invoice.js';
import DeliveryNote from '../models/DeliveryNote.js';

const calculateTotals = (items, discountAmount = 0) => {
  let subtotal = 0;
  let taxAmount = 0;

  items.forEach((item) => {
    const itemTotal = item.quantity * item.unitPrice;
    const itemTax = (itemTotal * item.taxRate) / 100;
    item.total = itemTotal + itemTax;
    subtotal += itemTotal;
    taxAmount += itemTax;
  });

  // Ajuster la taxe en fonction de la remise (au prorata)
  let finalTax = taxAmount;
  if (subtotal > 0) {
    finalTax = taxAmount * (1 - (discountAmount / subtotal));
  }

  return { subtotal, taxAmount: finalTax, totalAmount: (subtotal - discountAmount) + finalTax };
};

export const getAllQuotes = async (req, res) => {
  try {
    const quotes = await Quote.find({ userId: req.userId })
      .populate('clientId', 'name email companyName');
    res.json(quotes);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

export const getQuoteById = async (req, res) => {
  try {
    const quote = await Quote.findOne({
      _id: req.params.id,
      userId: req.userId,
    }).populate('clientId');

    if (!quote) {
      return res.status(404).json({ message: 'Devis non trouvé' });
    }

    res.json(quote);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

export const createQuote = async (req, res) => {
  try {
    let { clientId, quoteNumber, quoteDate, validUntil, items, notes, currency, discountAmount, paymentTerms, depositAmount } = req.body;

    if (!clientId || !items || items.length === 0) {
      return res.status(400).json({ message: 'Données requises manquantes' });
    }

    if (!quoteNumber) {
      const count = await Quote.countDocuments();
      quoteNumber = `DEV-${new Date().getFullYear()}-${(count + 1).toString().padStart(4, '0')}`;
    }

    if (!validUntil) {
      const date = new Date(quoteDate || Date.now());
      date.setDate(date.getDate() + 30);
      validUntil = date;
    }

    const { subtotal, taxAmount, totalAmount } = calculateTotals(items, discountAmount || 0);

    const newQuote = new Quote({
      userId: req.userId,
      clientId,
      quoteNumber,
      quoteDate,
      validUntil,
      items,
      notes,
      currency,
      discountAmount: discountAmount || 0,
      paymentTerms,
      depositAmount,
      subtotal,
      taxAmount,
      totalAmount,
    });

    await newQuote.save();
    await newQuote.populate('clientId');

    res.status(201).json(newQuote);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

export const updateQuote = async (req, res) => {
  try {
    const { clientId, quoteNumber, quoteDate, validUntil, items, notes, status, currency, discountAmount, paymentTerms, depositAmount } = req.body;

    const { subtotal, taxAmount, totalAmount } = calculateTotals(items || [], discountAmount || 0);

    const quote = await Quote.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      {
        clientId,
        quoteNumber,
        quoteDate,
        validUntil,
        items,
        notes,
        status,
        currency,
        discountAmount: discountAmount || 0,
        paymentTerms,
        depositAmount,
        subtotal,
        taxAmount,
        totalAmount,
        updatedAt: Date.now(),
      },
      { new: true }
    ).populate('clientId');

    if (!quote) {
      return res.status(404).json({ message: 'Devis non trouvé' });
    }

    res.json(quote);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

export const deleteQuote = async (req, res) => {
  try {
    const quote = await Quote.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!quote) {
      return res.status(404).json({ message: 'Devis non trouvé' });
    }

    res.json({ message: 'Devis supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

export const updateQuoteStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const quote = await Quote.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { status, updatedAt: Date.now() },
      { new: true }
    ).populate('clientId');

    if (!quote) {
      return res.status(404).json({ message: 'Devis non trouvé' });
    }

    res.json(quote);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};
