import PDFDocument from 'pdfkit';
import Quote from '../models/Quote.js';
import { generatePdf } from './pdf-generator.js';

export const generateQuotePDF = async (req, res) => {
  let doc;
  try {
    const quote = await Quote.findOne({
      _id: req.params.id,
      userId: req.userId,
    }).populate('clientId');

    if (!quote) {
      return res.status(404).json({ message: 'Devis non trouvé' });
    }

    doc = new PDFDocument();
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="devis-${quote.quoteNumber}.pdf"`);
    
    doc.pipe(res);

    generatePdf(doc, quote);

    doc.end();
  } catch (error) {
    console.error('Erreur génération PDF Devis:', error);
    if (doc) doc.unpipe(res);
    if (!res.headersSent) {
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  }
};
