import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function generateHeader(doc) {
  // Remplacez ces informations par les vôtres. Idéalement, elles devraient
  // provenir de la base de données ou d'un fichier de configuration.
  const company = {
    name: "Votre Nom d'Entreprise",
    address: "123 Rue de l'Exemple",
    zipCode: "75001",
    city: "Paris",
    phone: "01 23 45 67 89",
    email: "contact@votre-entreprise.com",
    // Mettez ici votre numéro de SIRET, NAF, etc.
    siret: "SIRET 123 456 789 00011" 
  };

  // Essayez de charger un logo depuis le dossier public du backend
  // Le chemin attendu est : backend/public/logo.png
  const logoPath = path.join(__dirname, '..', 'public', 'logo.png');
  if (fs.existsSync(logoPath)) {
    doc.image(logoPath, 50, 45, { width: 80 });
  }

  doc
    .fillColor("#444444")
    .fontSize(10)
    .text(company.name, 200, 50, { align: "right" })
    .text(company.address, 200, 65, { align: "right" })
    .text(`${company.zipCode} ${company.city}`, 200, 80, { align: "right" })
    .text(company.siret, 200, 95, { align: "right" })
    .moveDown();
}

function generateCustomerInformation(doc, document) {
  const docType = document.constructor.modelName; // 'Quote', 'Invoice', 'Proforma'
  let title = '';
  let numberLabel = '';
  let number = '';
  let dateLabel = '';
  let date = '';
  let validUntilLabel = '';
  let validUntil = '';
  let dueDateLabel = '';
  let dueDate = '';

  switch(docType) {
    case 'Quote':
      title = 'DEVIS';
      numberLabel = 'Numéro de devis:';
      number = document.quoteNumber;
      dateLabel = 'Date du devis:';
      date = document.quoteDate;
      validUntilLabel = "Valide jusqu'au:";
      validUntil = document.validUntil;
      break;
    case 'Invoice':
      title = 'FACTURE';
      numberLabel = 'Numéro de facture:';
      number = document.invoiceNumber;
      dateLabel = 'Date de facture:';
      date = document.invoiceDate;
      dueDateLabel = 'Date d\'échéance:';
      dueDate = document.dueDate;
      break;
    case 'Proforma':
      title = 'FACTURE PROFORMA';
      numberLabel = 'Numéro de proforma:';
      number = document.proformaNumber;
      dateLabel = 'Date de proforma:';
      date = document.proformaDate;
      validUntilLabel = "Valide jusqu'au:";
      validUntil = document.validUntil;
      break;
  }

  doc.fillColor("#444444").fontSize(20).text(title, 50, 160);
  generateHr(doc, 185);

  const customerInformationTop = 200;

  doc
    .fontSize(10)
    .text(numberLabel, 50, customerInformationTop)
    .font("Helvetica-Bold")
    .text(number, 150, customerInformationTop)
    .font("Helvetica")
    .text(dateLabel, 50, customerInformationTop + 15)
    .text(new Date(date).toLocaleDateString("fr-FR"), 150, customerInformationTop + 15);

  if (validUntil) {
    doc.text(validUntilLabel, 50, customerInformationTop + 30)
       .text(new Date(validUntil).toLocaleDateString("fr-FR"), 150, customerInformationTop + 30);
  }
  if (dueDate) {
    doc.text(dueDateLabel, 50, customerInformationTop + 30)
       .text(new Date(dueDate).toLocaleDateString("fr-FR"), 150, customerInformationTop + 30);
  }

  doc
    .font("Helvetica-Bold")
    .text(document.clientId?.companyName || document.clientId?.name || 'Client Inconnu', 300, customerInformationTop)
    .font("Helvetica")
    .text(document.clientId?.address?.street || '', 300, customerInformationTop + 15)
    .text(
      `${document.clientId?.address?.zipCode || ''} ${document.clientId?.address?.city || ''}`,
      300,
      customerInformationTop + 30
    )
    .moveDown();

  generateHr(doc, 252);
}

function generateInvoiceTable(doc, document) {
  const tableTop = 300;
  doc.font("Helvetica-Bold");
  generateTableRow(
    doc,
    tableTop,
    "Article",
    "Prix Unitaire HT",
    "Quantité",
    "Total HT"
  );
  generateHr(doc, tableTop + 20);
  doc.font("Helvetica");

  let position = tableTop;
  for (const item of document.items) {
    position += 30;
    const itemTotal = item.unitPrice * item.quantity;
    generateTableRow(
      doc,
      position,
      item.description,
      formatCurrency(item.unitPrice, document.currency),
      item.quantity,
      formatCurrency(itemTotal, document.currency)
    );
    generateHr(doc, position + 20);
  }

  const subtotalPosition = position + 30;
  doc.font("Helvetica-Bold");
  generateTableRow(
    doc,
    subtotalPosition,
    "",
    "",
    "Sous-total HT",
    formatCurrency(document.subtotal, document.currency)
  );
  doc.font("Helvetica");

  let nextPosition = subtotalPosition;
  if (document.discountAmount > 0) {
    nextPosition += 20;
    generateTableRow(
      doc,
      nextPosition,
      "",
      "",
      "Remise",
      `- ${formatCurrency(document.discountAmount, document.currency)}`
    );
  }

  nextPosition += 20;
  generateTableRow(
    doc,
    nextPosition,
    "",
    "",
    "Total HT",
    formatCurrency(document.subtotal - (document.discountAmount || 0), document.currency)
  );

  nextPosition += 20;
  generateTableRow(
    doc,
    nextPosition,
    "",
    "",
    "TVA",
    formatCurrency(document.taxAmount, document.currency)
  );

  nextPosition += 25;
  doc.font("Helvetica-Bold");
  generateTableRow(
    doc,
    nextPosition,
    "",
    "",
    "Total TTC",
    formatCurrency(document.totalAmount, document.currency)
  );
  doc.font("Helvetica");
  
  if (document.depositAmount > 0 && document.constructor.modelName === 'Quote') {
      nextPosition += 20;
      const depositValue = (document.totalAmount * document.depositAmount) / 100;
      generateTableRow(
        doc,
        nextPosition,
        "",
        "",
        `Acompte (${document.depositAmount}%)`,
        formatCurrency(depositValue, document.currency)
      );
  }
}

function generateFooter(doc) {
  doc
    .fontSize(8)
    .text(
      "Pied de page - Votre Nom d'Entreprise - Adresse - Tél - Email",
      50,
      780,
      { align: "center", width: 500 }
    );
}

function generateTableRow(doc, y, c1, c2, c3, c4) {
  doc
    .fontSize(10)
    .text(c1, 50, y, { width: 230 })
    .text(c2, 280, y, { width: 90, align: "right" })
    .text(c3, 370, y, { width: 90, align: "right" })
    .text(c4, 0, y, { align: "right" });
}

function generateHr(doc, y) {
  doc
    .strokeColor("#aaaaaa")
    .lineWidth(1)
    .moveTo(50, y)
    .lineTo(550, y)
    .stroke();
}

function formatCurrency(amount, currency) {
  return (amount || 0).toFixed(2) + " " + currency;
}

export function generatePdf(doc, document) {
    generateHeader(doc);
    generateCustomerInformation(doc, document);
    generateInvoiceTable(doc, document);

    if (document.notes) {
        doc.moveDown(2);
        doc.fontSize(10).text('Notes:', 50, doc.y, { underline: true });
        doc.fontSize(9).text(document.notes);
    }

    generateFooter(doc);
}