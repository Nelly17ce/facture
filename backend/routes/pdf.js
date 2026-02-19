import express from 'express';
import { generateInvoicePDF } from '../controllers/pdfController.js';
import { generateQuotePDF } from '../controllers/quotePdfController.js';
import { generateProformaPDF } from '../controllers/proformaPdfController.js';
import { generateDeliveryNotePDF } from '../controllers/deliveryNotePdfController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// Routes PDF
router.get('/invoice/:id', authMiddleware, generateInvoicePDF);
router.get('/quote/:id', authMiddleware, generateQuotePDF);
router.get('/proforma/:id', authMiddleware, generateProformaPDF);
router.get('/delivery-note/:id', authMiddleware, generateDeliveryNotePDF);

export default router;
