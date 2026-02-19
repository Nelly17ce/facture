import DeliveryNote from '../models/DeliveryNote.js';

export const getAllDeliveryNotes = async (req, res) => {
  try {
    const deliveryNotes = await DeliveryNote.find({ userId: req.userId })
      .populate('clientId', 'name email');
    res.json(deliveryNotes);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

export const getDeliveryNoteById = async (req, res) => {
  try {
    const deliveryNote = await DeliveryNote.findOne({
      _id: req.params.id,
      userId: req.userId,
    }).populate('clientId');

    if (!deliveryNote) {
      return res.status(404).json({ message: 'Bordereau de livraison non trouvé' });
    }

    res.json(deliveryNote);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

export const createDeliveryNote = async (req, res) => {
  try {
    const {
      clientId,
      deliveryNoteNumber,
      deliveryDate,
      expectedDeliveryDate,
      items,
      deliveryAddress,
      carrier,
      trackingNumber,
      recipientName,
      notes,
    } = req.body;

    if (!clientId || !deliveryNoteNumber || !items || items.length === 0) {
      return res.status(400).json({ message: 'Données requises manquantes' });
    }

    const newDeliveryNote = new DeliveryNote({
      userId: req.userId,
      clientId,
      deliveryNoteNumber,
      deliveryDate,
      expectedDeliveryDate,
      items,
      deliveryAddress,
      carrier,
      trackingNumber,
      recipientName,
      notes,
    });

    await newDeliveryNote.save();
    await newDeliveryNote.populate('clientId');

    res.status(201).json(newDeliveryNote);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

export const updateDeliveryNote = async (req, res) => {
  try {
    const {
      clientId,
      deliveryNoteNumber,
      deliveryDate,
      expectedDeliveryDate,
      items,
      status,
      deliveryAddress,
      carrier,
      trackingNumber,
      signatureDate,
      recipientName,
      notes,
    } = req.body;

    const deliveryNote = await DeliveryNote.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      {
        clientId,
        deliveryNoteNumber,
        deliveryDate,
        expectedDeliveryDate,
        items,
        status,
        deliveryAddress,
        carrier,
        trackingNumber,
        signatureDate,
        recipientName,
        notes,
        updatedAt: Date.now(),
      },
      { new: true }
    ).populate('clientId');

    if (!deliveryNote) {
      return res.status(404).json({ message: 'Bordereau de livraison non trouvé' });
    }

    res.json(deliveryNote);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

export const deleteDeliveryNote = async (req, res) => {
  try {
    const deliveryNote = await DeliveryNote.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!deliveryNote) {
      return res.status(404).json({ message: 'Bordereau de livraison non trouvé' });
    }

    res.json({ message: 'Bordereau de livraison supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

export const updateDeliveryNoteStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const deliveryNote = await DeliveryNote.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { status, updatedAt: Date.now() },
      { new: true }
    ).populate('clientId');

    if (!deliveryNote) {
      return res.status(404).json({ message: 'Bordereau de livraison non trouvé' });
    }

    res.json(deliveryNote);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};
