import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

// Import des routes
import authRoutes from './routes/auth.js';
import clientRoutes from './routes/clients.js';
import invoiceRoutes from './routes/invoices.js';
import quoteRoutes from './routes/quotes.js';
import proformaRoutes from './routes/proformas.js';
import deliveryNoteRoutes from './routes/deliveryNotes.js';
import pdfRoutes from './routes/pdf.js';

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Connexion MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✓ Connecté à MongoDB'))
.catch(err => console.error('✗ Erreur de connexion MongoDB:', err));

// Routes
app.get('/', (req, res) => {
  res.json({ message: 'Bienvenue sur l\'API de gestion des factures' });
});

// Routes API
app.use('/api/auth', authRoutes);
app.use('/api/clients', clientRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/quotes', quoteRoutes);
app.use('/api/proformas', proformaRoutes);
app.use('/api/delivery-notes', deliveryNoteRoutes);
app.use('/api/pdf', pdfRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✓ Serveur lancé sur le port ${PORT}`);
});
