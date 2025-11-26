// Server-side PDF generator using pdfkit
// Produces a readable plan set PDF from plan JSON
// This runs on the server (Node) and returns a Buffer

// eslint-disable-next-line @typescript-eslint/no-var-requires
const PDFDocument = require('pdfkit');

export async function generatePlanSetPdfBuffer(title: string, plan: any): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const chunks: any[] = [];
      doc.on('data', (c: any) => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));

      // Header
      doc.fillColor('#0f172a').fontSize(20).text(title, { align: 'left' });
      doc.moveDown(0.25);
      doc.fontSize(10).fillColor('#334155').text(`Generated: ${new Date().toISOString()}`);
      doc.moveDown();

      // Project summary section
      if (plan?.data) {
        const data = plan.data;
        doc.fontSize(14).fillColor('#083344').text('Summary', { underline: true });
        doc.moveDown(0.5);

        // Pretty-print key fields if present
        const rows: Array<{ k: string; v: string }>= [];
        if (data.roof) {
          rows.push({ k: 'Roof Type', v: String(data.roof.roofType || '') });
          rows.push({ k: 'Roof Area (sq ft)', v: String(data.roof.areaSqFt || '') });
          rows.push({ k: 'Tilt (deg)', v: String(data.roof.tilt || '') });
        }
        if (data.equipment) {
          rows.push({ k: 'Modules', v: String(data.equipment.modules || '') });
          rows.push({ k: 'Inverters', v: String(data.equipment.inverters || '') });
        }
        if (data.electrical) {
          rows.push({ k: 'Estimated Production (kWh)', v: String(data.electrical.estimatedProductionKWh || '') });
        }

        rows.forEach((r) => {
          doc.font('Helvetica-Bold').fontSize(10).fillColor('#0b5e4b').text(r.k + ': ', { continued: true });
          doc.font('Helvetica').fontSize(10).fillColor('#0f172a').text(r.v);
        });
        doc.moveDown();

        // Full JSON dump on following page
        doc.addPage();
        doc.fontSize(12).fillColor('#083344').text('Full Plan JSON', { underline: true });
        doc.moveDown(0.5);
        const json = JSON.stringify(plan.data || plan, null, 2);
        doc.font('Courier').fontSize(9).fillColor('#0f172a').text(json, { lineGap: 2 });
      } else {
        const json = JSON.stringify(plan || {}, null, 2);
        doc.font('Courier').fontSize(10).text(json);
      }

      doc.end();
    } catch (e) {
      reject(e);
    }
  });
}

export default generatePlanSetPdfBuffer;
