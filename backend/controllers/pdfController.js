import PDFDocument from 'pdfkit';
import Invoice from '../models/Invoice.js';
import Client from '../models/Client.js';
import { generatePdf } from './pdf-generator.js';

export const generateInvoicePDF = async (req, res) => {
  let doc;
  try {
    const invoice = await Invoice.findOne({
      _id: req.params.id,
      userId: req.userId,
    }).populate('clientId');

    if (!invoice) {
      return res.status(404).json({ message: 'Facture non trouvée' });
    }

    doc = new PDFDocument({ margin: 50, size: 'A4' });
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="facture-${invoice.invoiceNumber}.pdf"`);
    
    doc.pipe(res);

    generatePdf(doc, invoice);

    doc.end();
  } catch (error) {
    console.error('Erreur génération PDF Facture:', error);
    if (doc) doc.unpipe(res);
    if (!res.headersSent) {
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  }
};
