import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import ExcelJS from 'exceljs';
import { Document, Packer, Paragraph, Table, TableCell, TableRow, WidthType, AlignmentType, HeadingLevel } from 'docx';
import { saveAs } from 'file-saver';
import { CostCenterData, WorkStageData } from '@/src/constants/initialPlanningData';

const formatCurrency = (val?: number) => {
  if (val === undefined || val === null) return '';
  return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
};

const formatNumber = (val?: number) => {
  if (val === undefined || val === null) return '';
  return val.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

export const generatePDF = (baseName: string, costCenters: CostCenterData[], workStages: WorkStageData[]) => {
  const doc = new jsPDF({ orientation: 'landscape' });
  
  doc.setFontSize(18);
  doc.text(`Relatório de Planejamento: ${baseName}`, 14, 22);
  
  doc.setFontSize(11);
  doc.setTextColor(100);
  doc.text(`Gerado em: ${new Date().toLocaleString('pt-BR')}`, 14, 30);

  const tableData: any[] = [];
  
  costCenters.forEach(cc => {
    // Level 1: Cost Center (35% Gray)
    tableData.push([
      { 
        content: cc.code, 
        styles: { fillColor: [166, 166, 166], fontStyle: 'bold' } 
      },
      { 
        content: cc.name, 
        styles: { fillColor: [166, 166, 166], fontStyle: 'bold' } 
      }
    ]);
    
    const ccWS = workStages.filter(ws => ws.costCenterCode === cc.code);
    ccWS.forEach(ws => {
      const isLevel2 = !ws.parentCode;
      
      if (isLevel2) {
        // Level 2: Work Stage (15% Gray)
        tableData.push([
          { content: ws.code, styles: { fillColor: [217, 217, 217], fontStyle: 'bold' } },
          { content: ws.name, styles: { fillColor: [217, 217, 217], fontStyle: 'bold' } }
        ]);
      } else {
        // Level 3: Activity (No Highlight)
        tableData.push([
          { content: ws.code },
          { content: ws.name }
        ]);
      }
    });
  });

  autoTable(doc, {
    startY: 35,
    head: [['Código', 'Descrição']],
    body: tableData,
    theme: 'grid',
    headStyles: { fillColor: [245, 158, 11], textColor: 255 },
    styles: { fontSize: 9 },
    columnStyles: {
      0: { cellWidth: 40 },
      1: { cellWidth: 'auto' }
    }
  });

  doc.save(`Relatorio_${baseName.replace(/\s+/g, '_')}.pdf`);
};

export const generateXLSX = async (baseName: string, costCenters: CostCenterData[], workStages: WorkStageData[]) => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet('Planejamento');

  // Add Header
  const headerRow = worksheet.addRow(['Código', 'Descrição']);
  headerRow.eachCell((cell) => {
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFF59E0B' } // Amber 500
    };
    cell.font = {
      color: { argb: 'FFFFFFFF' },
      bold: true
    };
  });

  costCenters.forEach(cc => {
    // Level 1: Cost Center (35% Gray)
    const ccRow = worksheet.addRow([cc.code, cc.name]);
    ccRow.eachCell((cell) => {
      cell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFA6A6A6' }
      };
      cell.font = { bold: true };
    });
    
    const ccWS = workStages.filter(ws => ws.costCenterCode === cc.code);
    ccWS.forEach(ws => {
      const isLevel2 = !ws.parentCode;
      const wsRow = worksheet.addRow([ws.code, ws.name]);
      
      if (isLevel2) {
        // Level 2: Work Stage (15% Gray)
        wsRow.eachCell((cell) => {
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FFD9D9D9' }
          };
          cell.font = { bold: true };
        });
      }
      // Level 3: Activity (No Highlight) - default
    });
  });

  worksheet.getColumn(1).width = 15;
  worksheet.getColumn(2).width = 60;

  const buffer = await workbook.xlsx.writeBuffer();
  saveAs(new Blob([buffer]), `Relatorio_${baseName.replace(/\s+/g, '_')}.xlsx`);
};

export const generateDOCX = async (baseName: string, costCenters: CostCenterData[], workStages: WorkStageData[]) => {
  const rows = [
    new TableRow({
      children: [
        new TableCell({ children: [new Paragraph({ text: "Código", style: "Heading2" })] }),
        new TableCell({ children: [new Paragraph({ text: "Descrição", style: "Heading2" })] }),
      ],
    }),
  ];

  costCenters.forEach(cc => {
    // Level 1: Cost Center (35% Gray)
    rows.push(
      new TableRow({
        children: [
          new TableCell({
            children: [new Paragraph({ text: cc.code, style: "Heading3" })],
            shading: { fill: "A6A6A6" },
          }),
          new TableCell({
            children: [new Paragraph({ text: cc.name, style: "Heading3" })],
            shading: { fill: "A6A6A6" },
          }),
        ],
      })
    );

    const ccWS = workStages.filter(ws => ws.costCenterCode === cc.code);
    ccWS.forEach(ws => {
      const isLevel2 = !ws.parentCode;
      
      if (isLevel2) {
        // Level 2: Work Stage (15% Gray)
        rows.push(
          new TableRow({
            children: [
              new TableCell({ 
                children: [new Paragraph({ text: ws.code, style: "Heading4" })],
                shading: { fill: "D9D9D9" },
              }),
              new TableCell({ 
                children: [new Paragraph({ text: ws.name, style: "Heading4" })],
                shading: { fill: "D9D9D9" },
              }),
            ],
          })
        );
      } else {
        // Level 3: Activity (No Highlight)
        rows.push(
          new TableRow({
            children: [
              new TableCell({ children: [new Paragraph(ws.code)] }),
              new TableCell({ children: [new Paragraph(ws.name)] }),
            ],
          })
        );
      }
    });
  });

  const doc = new Document({
    sections: [{
      properties: {},
      children: [
        new Paragraph({
          text: `Relatório de Planejamento: ${baseName}`,
          heading: HeadingLevel.HEADING_1,
          alignment: AlignmentType.CENTER,
        }),
        new Paragraph({
          text: `Gerado em: ${new Date().toLocaleString('pt-BR')}`,
          alignment: AlignmentType.RIGHT,
        }),
        new Paragraph({ text: "" }),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: rows,
        }),
      ],
    }],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `Relatorio_${baseName.replace(/\s+/g, '_')}.docx`);
};

export const generateBDIReport = (baseName: string, bdi: number, config: any) => {
  const doc = new jsPDF();
  
  // Header
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('Relatório de Composição de BDI', 14, 22);
  
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100);
  doc.text(`Orçamento: ${baseName}`, 14, 30);
  doc.text(`Gerado em: ${new Date().toLocaleString('pt-BR')}`, 14, 36);

  // Table Data
  const tableData = [
    ['1', 'Administração Central (AC)', 'AC', `${formatNumber(config.ac || 0)}%`],
    ['2', 'Riscos', 'R', `${formatNumber(config.r || 0)}%`],
    ['3', 'Seguros e Garantias', 'SG', `${formatNumber(config.sg || 0)}%`],
    ['4', 'Despesas Financeiras', 'DF', `${formatNumber(config.df || 0)}%`],
    ['5', 'Lucro', 'L', `${formatNumber(config.l || 0)}%`],
    ['6', 'Impostos', 'I', `${formatNumber(config.i || 0)}%`],
    ['6.1', '  PIS', '-', `${formatNumber(config.pis || 0)}%`],
    ['6.2', '  COFINS', '-', `${formatNumber(config.cofins || 0)}%`],
    ['6.3', '  ISSQN', '-', `${formatNumber(config.issqn || 0)}%`],
    ['6.4', '  CPRB', '-', `${formatNumber(config.cprb || 0)}%`],
    [{ content: 'BDI FINAL APLICADO', colSpan: 3, styles: { fontStyle: 'bold' as any, fillColor: [241, 196, 15] } }, { content: `${formatNumber(bdi)}%`, styles: { fontStyle: 'bold' as any, fillColor: [241, 196, 15] } }]
  ];

  autoTable(doc, {
    startY: 45,
    head: [['ITEM', 'DESCRIÇÃO', 'CÓD', 'VALORES PROPOSTOS (%)']],
    body: tableData as any,
    theme: 'grid',
    headStyles: { fillColor: [51, 65, 85], textColor: 255 },
    columnStyles: {
      0: { cellWidth: 20 },
      1: { cellWidth: 'auto' },
      2: { cellWidth: 20, halign: 'center' },
      3: { cellWidth: 40, halign: 'right' }
    }
  });

  // Footer / Source
  const finalY = (doc as any).lastAutoTable.finalY + 15;
  
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.text('FONTE:', 14, finalY);
  
  doc.setFont('helvetica', 'normal');
  const sources = [
    '1. Tribunal de Contas da União - TC 036.076/2011-2 - Acórdão Nº 2622/2013',
    '2. ISS conforme a Lei Complementar 116/2003 e a Lei 11.438/1997 da Prefeitura Municipal de São Paulo.',
    '3. CPRB conforme Lei nº 14.973/2024 em regime transitório para o ano de 2025.'
  ];
  
  sources.forEach((s, i) => {
    doc.text(s, 20, finalY + 5 + (i * 5));
  });

  const notesY = finalY + 25;
  doc.setFont('helvetica', 'bold');
  doc.text('NOTAS:', 14, notesY);
  
  doc.setFont('helvetica', 'normal');
  const notes = [
    '1. Deverão ser obedecidas as legislações trabalhistas e tributária vigentes, inclusive acordos de classes, sob pena de desclassificação da Proposta de Preços;',
    '2. É de responsabilidade da proponente a adequação de todas as fórmulas utilizadas na planilha orçamentária.'
  ];
  
  const splitNotes = doc.splitTextToSize(notes.join('\n\n'), 180);
  doc.text(splitNotes, 20, notesY + 5);

  doc.save(`Composicao_BDI_${baseName.replace(/\s+/g, '_')}.pdf`);
};
