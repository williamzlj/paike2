import {
  AlignmentType,
  BorderStyle,
  Document,
  PageOrientation,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  VerticalAlign,
  WidthType,
} from 'docx';
import { buildScheduleModel } from './exportModel';

const hex = (color?: string) => (color || '#ffffff').replace('#', '').toUpperCase();
const FONT = 'Microsoft YaHei';

const cellBorders = {
  top: { style: BorderStyle.SINGLE, size: 4, color: '808080' },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: '808080' },
  left: { style: BorderStyle.SINGLE, size: 4, color: '808080' },
  right: { style: BorderStyle.SINGLE, size: 4, color: '808080' },
};

const makeCell = (options: {
  text: string;
  fill: string;
  color: string;
  fontSize: number;
  bold?: boolean;
  widthPercent: number;
}) =>
  new TableCell({
    width: { size: options.widthPercent, type: WidthType.PERCENTAGE },
    shading: { type: ShadingType.CLEAR, fill: hex(options.fill), color: 'auto' },
    verticalAlign: VerticalAlign.CENTER,
    margins: { top: 60, bottom: 60, left: 60, right: 60 },
    borders: cellBorders,
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 0 },
        children: [
          new TextRun({
            text: options.text,
            bold: options.bold,
            size: Math.round(options.fontSize * 2),
            color: hex(options.color),
            font: FONT,
          }),
        ],
      }),
    ],
  });

export const exportAsWord = async (fileName: string = 'schedule.docx') => {
  const model = buildScheduleModel();
  const settings = model.tableSettings;
  const totalColumns = model.classrooms.length + 1;
  const timeWidth = Math.max(14, Math.floor(100 / totalColumns));
  const classroomWidth = Math.max(10, Math.floor((100 - timeWidth) / Math.max(1, model.classrooms.length)));

  const children: (Paragraph | Table)[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 100 },
      children: [new TextRun({ text: model.title, bold: true, size: Math.round(settings.titleFontSize * 2), font: FONT })],
    }),
  ];

  if (model.subtitle) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 100 },
        children: [new TextRun({ text: model.subtitle, size: Math.round(settings.subtitleFontSize * 2), color: '666666', font: FONT })],
      })
    );
  }

  model.days.forEach((day) => {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 200, after: 80 },
        children: [
          new TextRun({
            text: `${day.dayName}排课`,
            bold: true,
            size: Math.round(settings.dayHeaderFontSize * 2),
            color: hex(day.headerColor),
            font: FONT,
          }),
        ],
      })
    );

    const headerRow = new TableRow({
      tableHeader: true,
      children: [
        makeCell({ text: '时间', fill: day.headerColor, color: '#ffffff', fontSize: settings.headerFontSize, bold: true, widthPercent: timeWidth }),
        ...model.classrooms.map((classroom) =>
          makeCell({ text: classroom.name, fill: day.headerColor, color: '#ffffff', fontSize: settings.headerFontSize, bold: true, widthPercent: classroomWidth })
        ),
      ],
    });

    const bodyRows = day.rows.map(
      (row) =>
        new TableRow({
          children: [
            makeCell({
              text: row.timeText,
              fill: row.timeBgColor || '#e5e7eb',
              color: row.timeTextColor || (row.isBreak ? '#6b7280' : '#374151'),
              fontSize: settings.timeFontSize,
              bold: false,
              widthPercent: timeWidth,
            }),
            ...row.cells.map((cell) =>
              makeCell({
                text: cell.text,
                fill: cell.bgColor,
                color: cell.textColor,
                fontSize: row.isBreak ? settings.breakFontSize : settings.contentFontSize,
                bold: cell.strong,
                widthPercent: classroomWidth,
              })
            ),
          ],
        })
    );

    children.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [headerRow, ...bodyRows] }));
  });

  const plainNotes = (model.notes || '').replace(/<[^>]*>/g, '').trim();
  if (plainNotes) {
    children.push(
      new Paragraph({
        spacing: { before: 240 },
        children: [new TextRun({ text: `备注：${plainNotes}`, size: Math.round(settings.contentFontSize * 2), color: '374151', font: FONT })],
      })
    );
  }

  const doc = new Document({
    sections: [
      {
        properties: { page: { size: { orientation: PageOrientation.LANDSCAPE } } },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
