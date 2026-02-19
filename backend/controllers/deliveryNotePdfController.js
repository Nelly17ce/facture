import PDFDocument from 'pdfkit';
import DeliveryNote from '../models/DeliveryNote.js';

export const generateDeliveryNotePDF = async (req, res) => {
  let doc;
  try {
    const deliveryNote = await DeliveryNote.findOne({
      _id: req.params.id,
      userId: req.userId,
    }).populate('clientId');

    if (!deliveryNote) {
      return res.status(404).json({ message: 'Bordereau de livraison non trouvé' });
    }

    doc = new PDFDocument();
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="bordereau-${deliveryNote.deliveryNoteNumber}.pdf"`);
    
    doc.pipe(res);

    // Header
    doc.fontSize(20).text('BORDEREAU DE LIVRAISON', { align: 'center' });
    doc.fontSize(12).text(`Numéro: ${deliveryNote.deliveryNoteNumber}`, { align: 'center' });
    doc.moveDown();

    // Client info
    doc.fontSize(12).text('Client:', { underline: true });
    if (deliveryNote.clientId) {
      doc.fontSize(10).text(`${deliveryNote.clientId.name}`);
      if (deliveryNote.clientId.address?.street) {
        doc.text(`${deliveryNote.clientId.address.street}`);
      }
      if (deliveryNote.clientId.address?.city) {
        doc.text(`${deliveryNote.clientId.address.zipCode} ${deliveryNote.clientId.address.city}`);
      }
    } else {
      doc.fontSize(10).text('Client inconnu');
    }
    doc.moveDown();

    // Delivery info
    doc.fontSize(12).text('Informations de livraison:', { underline: true });
    doc.fontSize(10)
      .text(`Date de livraison: ${new Date(deliveryNote.deliveryDate).toLocaleDateString('fr-FR')}`);
    
    if (deliveryNote.expectedDeliveryDate) {
      doc.text(`Date prévue: ${new Date(deliveryNote.expectedDeliveryDate).toLocaleDateString('fr-FR')}`);
    }
    
    if (deliveryNote.carrier) {
      doc.text(`Transporteur: ${deliveryNote.carrier}`);
    }
    
    if (deliveryNote.trackingNumber) {
      doc.text(`Numéro de suivi: ${deliveryNote.trackingNumber}`);
    }
    
    if (deliveryNote.recipientName) {
      doc.text(`Destinataire: ${deliveryNote.recipientName}`);
    }
    doc.moveDown();

    // Items table
    doc.fontSize(11).text('Articles livraison', { underline: true });
    doc.moveDown(0.5);

    const tableTop = doc.y;
    const col1 = 50;
    const col2 = 400;

    doc.fontSize(10).text('Description', col1, tableTop);
    doc.text('Quantité', col2, tableTop);

    let y = tableTop + 20;
    deliveryNote.items.forEach((item) => {
      doc.fontSize(9);
      doc.text(item.description, col1, y);
      doc.text(item.quantity.toString(), col2, y);
      y += 20;
    });

    doc.moveTo(50, y).lineTo(550, y).stroke();

    doc.moveDown(2);
    doc.fontSize(10).text(`Statut: ${deliveryNote.status}`, { align: 'center' });

    if (deliveryNote.notes) {
      doc.moveDown();
      doc.fontSize(10).text('Notes:', { underline: true });
      doc.fontSize(9).text(deliveryNote.notes);
    }

    doc.moveDown(2);
    doc.fontSize(9).text('_'.repeat(60), { align: 'center' });
    doc.fontSize(9).text('Signature du destinataire', { align: 'center' });

    doc.end();
  } catch (error) {
    console.error('Erreur génération PDF Bordereau:', error);
    if (doc) doc.unpipe(res);
    if (!res.headersSent) {
      res.status(500).json({ message: 'Erreur serveur', error: error.message });
    }
  }
};
