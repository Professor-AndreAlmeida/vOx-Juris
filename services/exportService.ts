import { jsPDF } from 'jspdf';
import { AIAnalysis, Message } from '../types';

export const generateAnalysisPDF = (analysis: AIAnalysis, caseTitle: string) => {
  const doc = new jsPDF();
  let y = 20;

  // Title
  doc.setFont("times", "bold");
  doc.setFontSize(18);
  doc.text(`Análise Jurídica: ${caseTitle}`, 20, y);
  y += 15;

  doc.setFontSize(12);
  doc.setFont("times", "normal");
  doc.text(`Gerado por vOx Juris em ${new Date().toLocaleDateString()}`, 20, y);
  y += 20;

  const addSection = (title: string, items: string[]) => {
    if (y > 270) { doc.addPage(); y = 20; }
    doc.setFont("times", "bold");
    doc.text(title, 20, y);
    y += 10;
    
    doc.setFont("times", "normal");
    items.forEach(item => {
        if (y > 280) { doc.addPage(); y = 20; }
        const splitText = doc.splitTextToSize(`• ${item}`, 170);
        doc.text(splitText, 20, y);
        y += (splitText.length * 7) + 3;
    });
    y += 10;
  };

  addSection("Pontos Fortes", analysis.strengths);
  addSection("Pontos Fracos", analysis.weaknesses);
  addSection("Riscos", analysis.risks);
  addSection("Sugestões", analysis.suggestions);

  if (analysis.cost) {
      if (y > 280) { doc.addPage(); y = 20; }
      y += 10;
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(`Custo Computacional Estimado: $${analysis.cost.totalCostUSD.toFixed(5)}`, 20, y);
  }

  doc.save(`Analise_${caseTitle.replace(/\s+/g, '_')}.pdf`);
};

export const generateChatPDF = (messages: Message[], title: string, subtitle: string) => {
    const doc = new jsPDF();
    let y = 20;

    doc.setFont("times", "bold");
    doc.setFontSize(16);
    doc.text(title, 20, y);
    y += 10;
    doc.setFontSize(12);
    doc.setFont("times", "italic");
    doc.text(subtitle, 20, y);
    y += 20;

    doc.setFont("times", "normal");
    doc.setFontSize(11);

    messages.forEach(msg => {
        if (y > 270) { doc.addPage(); y = 20; }
        
        const role = msg.role === 'user' ? 'Advogado' : 'IA';
        doc.setFont("times", "bold");
        doc.text(`${role} [${new Date(msg.timestamp).toLocaleTimeString()}]:`, 20, y);
        y += 7;

        doc.setFont("times", "normal");
        const splitText = doc.splitTextToSize(msg.text, 170);
        doc.text(splitText, 20, y);
        y += (splitText.length * 6) + 10;
    });

    doc.save(`Transcript_${title.replace(/\s+/g, '_')}.pdf`);
};