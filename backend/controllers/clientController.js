import Client from '../models/Client.js';

export const getAllClients = async (req, res) => {
  try {
    const clients = await Client.find({ userId: req.userId });
    res.json(clients);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

export const getClientById = async (req, res) => {
  try {
    const client = await Client.findOne({
      _id: req.params.id,
      userId: req.userId,
    });
    if (!client) {
      return res.status(404).json({ message: 'Client non trouvé' });
    }
    res.json(client);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

export const createClient = async (req, res) => {
  try {
    const { name, email, phone, address, taxId, companyName, notes } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: 'Nom et email requis' });
    }

    const newClient = new Client({
      userId: req.userId,
      name,
      email,
      phone,
      address,
      taxId,
      companyName,
      notes,
    });

    await newClient.save();
    res.status(201).json(newClient);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

export const updateClient = async (req, res) => {
  try {
    const { name, email, phone, address, taxId, companyName, notes, isActive } = req.body;

    const client = await Client.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      {
        name,
        email,
        phone,
        address,
        taxId,
        companyName,
        notes,
        isActive,
        updatedAt: Date.now(),
      },
      { new: true }
    );

    if (!client) {
      return res.status(404).json({ message: 'Client non trouvé' });
    }

    res.json(client);
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};

export const deleteClient = async (req, res) => {
  try {
    const client = await Client.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId,
    });

    if (!client) {
      return res.status(404).json({ message: 'Client non trouvé' });
    }

    res.json({ message: 'Client supprimé avec succès' });
  } catch (error) {
    res.status(500).json({ message: 'Erreur serveur', error: error.message });
  }
};
