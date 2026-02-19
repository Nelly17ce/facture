import PDFDocument from 'pdfkit';
import Proforma from '../models/Proforma.js';
import { generatePdf } from './pdf-generator.js';

export const generateProformaPDF = async (req, res) => {
  let doc;
  try {
    const proforma = await Proforma.findOne({
      _id: req.params.id,
      userId: req.userId,
    }).populate('clientId');

    if (!proforma) {
      return res.status(404).json({ message: 'Proforma non trouvé' });
    }

    doc = new PDFDocument();
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="proforma-${proforma.proformaNumber}.pdf"`);
    
    doc.pipe(res);

    generatePdf(doc, proforma);

    doc.end();
  } catch (error) {
    console.error('Erreur génération PDF Proforma:', error);
    if (doc) doc.unpipe(res);
    if (!res.headersSent) {
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  }
};
