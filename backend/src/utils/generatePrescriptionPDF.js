const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const { PassThrough } = require('stream');

const FONT_DIR = path.join(__dirname, '..', 'assets', 'fonts');

const VIETNAMESE_FONT_FILES = [
  'NotoSans-Regular.ttf',
  'NotoSans-Regular.otf',
  'DejaVuSans.ttf',
  'DejaVuSans-Regular.ttf',
  'Roboto-Regular.ttf',
  'Arial.ttf',
  'Arial-Regular.ttf',
];

function findFontPath() {
  if (fs.existsSync(FONT_DIR) && fs.statSync(FONT_DIR).isDirectory()) {
    const candidates = VIETNAMESE_FONT_FILES.map((file) => path.join(FONT_DIR, file));
    const anyTtf = fs
      .readdirSync(FONT_DIR)
      .filter((file) => /\.(ttf|otf)$/i.test(file))
      .map((file) => path.join(FONT_DIR, file));

    return (
      candidates.find((p) => fs.existsSync(p)) ||
      anyTtf[0] ||
      null
    );
  }
  return null;
}

const generatePrescriptionPDF = async (data) => {
  const { patientName, doctorName, clinicName, specialtyName, date, medications, notes, signature, reexaminationDate } = data;

  const fontPath = findFontPath();

  if (!fontPath) {
    throw new Error(
      `Không tìm thấy font tiếng Việt. ` +
      `Vui lòng đặt một file font .ttf hoặc .otf (NotoSans, DejaVu, Roboto, Arial...) ` +
      `vào thư mục: ${FONT_DIR}`
    );
  }

  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const chunks = [];
    const stream = new PassThrough();

    doc.pipe(stream);
    stream.on('data', (chunk) => chunks.push(chunk));
    stream.on('end', () => resolve(Buffer.concat(chunks)));
    stream.on('error', reject);
    doc.on('error', reject);

    doc.registerFont('VietnameseFont', fontPath);

    const font = 'VietnameseFont';
    const primaryColor = '#2563eb';
    const textColor = '#111827';
    const mutedColor = '#6b7280';

    // --- Header ---
    doc
      .font(font)
      .fontSize(24)
      .fillColor(primaryColor)
      .text('ĐƠN THUỐC', { align: 'center' });

    doc
      .fontSize(11)
      .fillColor(mutedColor)
      .text('Healthcare Booking - Hệ thống đặt lịch khám bệnh', { align: 'center' });

    doc.moveDown(1.5);

    // --- Patient / Doctor / Date info ---
    doc.fontSize(12).fillColor(textColor);

    const infoItems = [
      { label: 'Bệnh nhân', value: patientName || 'Chưa cập nhật' },
      { label: 'Bác sĩ', value: doctorName || 'Chưa cập nhật' },
      { label: 'Phòng khám', value: clinicName || 'Chưa cập nhật' },
      { label: 'Chuyên khoa', value: specialtyName || 'Chưa cập nhật' },
      { label: 'Ngày kê đơn', value: date || 'Chưa cập nhật' },
    ];

    infoItems.forEach((item) => {
      doc
        .font(font)
        .fillColor(mutedColor)
        .text(`${item.label}: `, { continued: true })
        .fillColor(textColor)
        .text(item.value);
      doc.moveDown(0.3);
    });

    doc.moveDown(0.8);

    // --- Medications table ---
    doc
      .font(font)
      .fontSize(14)
      .fillColor(textColor)
      .text('Danh sách thuốc');
    doc.moveDown(0.5);

    const tableTop = doc.y;
    const rowHeight = 28;
    const tableLeft = 50;
    const tableWidth = 512;

    const colX = [
      tableLeft,
      tableLeft + 40,
      tableLeft + 210,
      tableLeft + 330,
      tableLeft + 420,
    ];

    const colW = [40, 170, 120, 90, 92];
    const colAlign = ['center', 'left', 'left', 'center', 'center'];

    // Table header
    doc
      .rect(tableLeft, tableTop, tableWidth, rowHeight)
      .fillAndStroke('#f3f4f6', '#d1d5db');

    const headers = ['STT', 'Tên thuốc', 'Liều dùng', 'Số lượng', 'Thời điểm'];
    doc.font(font).fontSize(11).fillColor(textColor);

    headers.forEach((header, index) => {
      doc.text(
        header,
        colX[index],
        tableTop + 8,
        { width: colW[index], align: colAlign[index] }
      );
    });

    let y = tableTop + rowHeight;
    const meds = medications || [];

    if (meds.length === 0) {
      doc
        .rect(tableLeft, y, tableWidth, rowHeight)
        .stroke('#e5e7eb');
      doc
        .fontSize(11)
        .fillColor(mutedColor)
        .text('Không có thuốc trong đơn.', tableLeft + 10, y + 8, {
          width: tableWidth - 20,
        });
      y += rowHeight;
    } else {
      meds.forEach((med, index) => {
        const name = med.name || med || '';
        const dosage = med.dosage || '';
        const quantity = med.quantity ? String(med.quantity) : '';
        const time = med.timeOfDay || '';

        doc
          .rect(tableLeft, y, tableWidth, rowHeight)
          .stroke('#e5e7eb');

        const cells = [
          String(index + 1),
          name,
          dosage,
          quantity,
          time,
        ];

        doc.font(font).fontSize(11).fillColor(textColor);
        cells.forEach((cell, i) => {
          doc.text(
            cell,
            colX[i],
            y + 7,
            { width: colW[i] - 8, align: colAlign[i] }
          );
        });

        y += rowHeight;
      });
    }

    doc.y = y + 15;

    // --- Notes (left aligned) ---
    if (notes) {
      doc
        .font(font)
        .fontSize(12)
        .fillColor(mutedColor)
        .text('Ghi chú:', { continued: true })
        .fillColor(textColor)
        .text(` ${notes}`);
      doc.moveDown(1);
    }

    // --- Reexamination appointment (left aligned) ---
    if (reexaminationDate) {
      doc
        .font(font)
        .fontSize(12)
        .fillColor(mutedColor)
        .text('Lịch hẹn tái khám:', { continued: true })
        .fillColor(textColor)
        .text(` ${new Date(reexaminationDate).toLocaleDateString('vi-VN')}`);
      doc.moveDown(1);
    }

    // --- Doctor signature section with box ---
    const signatureY = doc.y;
    const signatureBoxWidth = 200;
    const signatureBoxHeight = 100;
    const pageWidth = doc.page.width;
    const signatureBoxX = pageWidth - 50 - signatureBoxWidth;

    // Draw box around signature area
    doc
      .rect(signatureBoxX, signatureY, signatureBoxWidth, signatureBoxHeight)
      .stroke('#d1d5db');

    // Signature label inside box
    doc
      .font(font)
      .fontSize(10)
      .fillColor(mutedColor)
      .text('Chữ ký bác sĩ', signatureBoxX + 5, signatureY + 5);

    // Draw signature image inside box
    if (signature && typeof signature === 'string' && signature.trim() !== '') {
      try {
        const base64Data = signature.replace(/^data:image\/\w+;base64,/, '');
        const signatureBuffer = Buffer.from(base64Data, 'base64');
        const imageWidth = signatureBoxWidth - 20;
        doc.image(signatureBuffer, signatureBoxX + 10, signatureY + 20, { width: imageWidth });
      } catch (error) {
        console.error('Error embedding signature image into PDF:', error);
        doc
          .font(font)
          .fontSize(9)
          .fillColor(mutedColor)
          .text('(Không thể hiển thị chữ ký)', signatureBoxX + 10, signatureY + 30);
      }
    } else {
      doc
        .font(font)
        .fontSize(9)
        .fillColor(mutedColor)
        .text('(Chưa có chữ ký)', signatureBoxX + 10, signatureY + 30);
    }

    // Doctor name and date below signature box
    doc
      .font(font)
      .fontSize(10)
      .fillColor(textColor)
      .text(`Họ tên bác sĩ: ${doctorName || 'Chưa cập nhật'}`, signatureBoxX, signatureY + signatureBoxHeight + 5);
    doc
      .font(font)
      .fontSize(10)
      .fillColor(mutedColor)
      .text(`Ngày ký: ${date || 'Chưa cập nhật'}`, signatureBoxX, signatureY + signatureBoxHeight + 20);

    // --- Footer ---
    const footerY = doc.page.height - 80;
    doc
      .font(font)
      .fontSize(9)
      .fillColor(mutedColor)
      .text(
        'Vui lòng mang đơn thuốc khi đến nhà thuốc hoặc liên hệ bác sĩ nếu cần tư vấn thêm.',
        50,
        footerY,
        { align: 'center', width: 512 }
      );

    doc.end();
  });
};

module.exports = generatePrescriptionPDF;