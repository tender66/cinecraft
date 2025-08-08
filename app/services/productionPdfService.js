// services/productionPdfService.js - Service PDF final pour CineCraft
import { Platform } from 'react-native';

// Import conditionnel pour mobile
let Print, Sharing, FileSystem;
if (Platform.OS !== 'web') {
  try {
    Print = require('expo-print');
    Sharing = require('expo-sharing');
    FileSystem = require('expo-file-system');
  } catch (e) {
    console.log('📱 Packages expo non disponibles:', e.message);
  }
}

// Générateur PDF web avec jsPDF
const generateWebPDF = async (callSheetData) => {
  return new Promise((resolve, reject) => {
    // Vérifier si jsPDF est déjà chargé
    if (window.jspdf) {
      generatePDFContent(callSheetData, resolve, reject);
      return;
    }

    // Charger jsPDF depuis CDN
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    
    script.onload = () => {
      generatePDFContent(callSheetData, resolve, reject);
    };
    
    script.onerror = () => {
      reject(new Error('Impossible de charger jsPDF'));
    };
    
    document.head.appendChild(script);
  });
};

const generatePDFContent = (data, resolve, reject) => {
  try {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Configuration
    const margin = 15;
    let yPos = margin;
    const pageWidth = doc.internal.pageSize.width;
    const pageHeight = doc.internal.pageSize.height;
    const maxWidth = pageWidth - (margin * 2);
    
    // Helper pour ajouter du texte avec gestion des pages
    const addText = (text, x, y, options = {}) => {
      if (y > pageHeight - 30) {
        doc.addPage();
        y = margin;
      }
      
      const fontSize = options.fontSize || 10;
      const maxTextWidth = options.maxWidth || maxWidth;
      
      doc.setFontSize(fontSize);
      if (options.bold) doc.setFont(undefined, 'bold');
      else doc.setFont(undefined, 'normal');
      
      const lines = doc.splitTextToSize(text, maxTextWidth);
      doc.text(lines, x, y);
      
      return y + (lines.length * fontSize * 0.6);
    };
    
    // Helper pour vérifier la place disponible
    const checkPageSpace = (neededSpace) => {
      if (yPos + neededSpace > pageHeight - 30) {
        doc.addPage();
        yPos = margin;
      }
    };

    // === HEADER ===
    doc.setFontSize(20);
    doc.setFont(undefined, 'bold');
    doc.text(data.basicInfo.projectTitle, margin, yPos);
    
    // Crew Call Circle
    const circleX = pageWidth - 35;
    const circleY = yPos + 15;
    doc.circle(circleX, circleY, 18);
    doc.setFontSize(18);
    doc.text(data.basicInfo.crewCall, circleX - 12, circleY - 2);
    doc.setFontSize(10);
    doc.text('AM', circleX - 6, circleY + 8);
    
    // Date Info
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text(data.basicInfo.date, pageWidth - 70, yPos);
    doc.setFontSize(12);
    doc.setFont(undefined, 'normal');
    doc.text(`Jour ${data.basicInfo.shootingDay} de ${data.basicInfo.totalDays}`, pageWidth - 70, yPos + 8);
    doc.text(`Script: ${data.basicInfo.scriptVersion}`, pageWidth - 70, yPos + 16);
    
    yPos += 40;
    
    // Ligne de séparation
    doc.setLineWidth(1);
    doc.line(margin, yPos, pageWidth - margin, yPos);
    yPos += 15;

    // === MÉTÉO ===
    checkPageSpace(35);
    doc.setFillColor(227, 242, 253);
    doc.rect(margin, yPos - 5, maxWidth, 25, 'F');
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('☀️ MÉTÉO', margin + 5, yPos + 5);
    
    doc.setFontSize(11);
    doc.setFont(undefined, 'normal');
    yPos = addText(`${data.weather?.temp || '--'}°C - ${data.weather?.condition || 'N/A'}`, margin + 5, yPos + 15);
    yPos = addText(`☔ ${data.weather?.rainChance || 0}% pluie | 💨 ${data.weather?.windSpeed || 0} km/h | 💧 ${data.weather?.humidity || 0}%`, margin + 5, yPos);
    yPos = addText(`🌅 ${data.weather?.sunrise || '--'} | 🌇 ${data.weather?.sunset || '--'}`, margin + 5, yPos);
    yPos += 15;

    // === ATTENTION ===
    if (data.notes?.attention) {
      checkPageSpace(30);
      doc.setFillColor(255, 243, 224);
      doc.rect(margin, yPos - 5, maxWidth, 25, 'F');
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      doc.text('⚠️ ATTENTION', margin + 5, yPos + 5);
      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      yPos = addText(data.notes.attention, margin + 5, yPos + 15, { maxWidth: maxWidth - 10 });
      yPos += 10;
    }

    // === LIEUX ===
    checkPageSpace(50);
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('📍 LIEUX & CONTACTS', margin, yPos);
    yPos += 10;
    
    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');
    
    const locations = [
      { title: '🏢 Production Office', data: data.locations?.productionOffice },
      { title: '🏥 Hôpital le Plus Proche', data: data.locations?.nearestHospital },
      { title: '🚗 Parking Équipe', data: data.locations?.crewParking },
      { title: '🏕️ Basecamp', data: data.locations?.basecamp }
    ];
    
    locations.forEach(location => {
      if (location.data?.address) {
        doc.setFont(undefined, 'bold');
        yPos = addText(location.title, margin, yPos);
        doc.setFont(undefined, 'normal');
        yPos = addText(location.data.address, margin + 5, yPos);
        if (location.data.phone) {
          yPos = addText(`📞 ${location.data.phone}`, margin + 5, yPos);
        }
        yPos += 3;
      }
    });
    
    yPos += 10;

    // === PLANNING ===
    checkPageSpace(60);
    doc.setFillColor(51, 51, 51);
    doc.rect(margin, yPos - 5, maxWidth, 15, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('📋 PLANNING DU JOUR', margin + 5, yPos + 5);
    doc.setTextColor(0, 0, 0);
    yPos += 15;
    
    if (data.schedule?.length > 0) {
      data.schedule.forEach((scene, index) => {
        checkPageSpace(25);
        
        // Fond alterné
        if (index % 2 === 0) {
          doc.setFillColor(248, 249, 250);
          doc.rect(margin, yPos - 3, maxWidth, 20, 'F');
        }
        
        doc.setFontSize(11);
        doc.setFont(undefined, 'bold');
        doc.setTextColor(33, 150, 243);
        yPos = addText(`Scène ${scene.number} - ${scene.type}`, margin + 5, yPos);
        
        doc.setTextColor(0, 0, 0);
        doc.setFont(undefined, 'normal');
        doc.setFontSize(9);
        yPos = addText(scene.description, margin + 5, yPos);
        yPos = addText(`📍 ${scene.location} | ⏰ ${scene.timeRange} | 👥 Cast: ${scene.cast?.join(', ')} | 📄 ${scene.pages} pgs`, margin + 5, yPos);
        yPos += 5;
      });
    } else {
      yPos = addText('Aucune scène programmée', margin + 5, yPos);
    }
    
    yPos += 10;

    // === DISTRIBUTION ===
    checkPageSpace(50);
    doc.setFillColor(51, 51, 51);
    doc.rect(margin, yPos - 5, maxWidth, 15, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text('⭐ DISTRIBUTION', margin + 5, yPos + 5);
    doc.setTextColor(0, 0, 0);
    yPos += 15;
    
    if (data.cast?.length > 0) {
      data.cast.forEach((actor, index) => {
        checkPageSpace(20);
        
        if (index % 2 === 0) {
          doc.setFillColor(248, 249, 250);
          doc.rect(margin, yPos - 3, maxWidth, 18, 'F');
        }
        
        doc.setFontSize(10);
        doc.setFont(undefined, 'bold');
        yPos = addText(`${actor.id}. ${actor.name} (${actor.character})`, margin + 5, yPos);
        
        doc.setFont(undefined, 'normal');
        doc.setFontSize(9);
        yPos = addText(`Status: ${actor.status} | Pickup: ${actor.pickup || '-'} | Call: ${actor.call} | Ready: ${actor.ready} | Wrap: ${actor.wrap || '-'}`, margin + 5, yPos);
        
        if (actor.notes) {
          doc.setFont(undefined, 'italic');
          yPos = addText(`Note: ${actor.notes}`, margin + 5, yPos);
        }
        yPos += 3;
      });
    } else {
      yPos = addText('Aucun acteur programmé', margin + 5, yPos);
    }

    // === NOTES GÉNÉRALES ===
    if (data.notes?.general) {
      yPos += 10;
      checkPageSpace(25);
      doc.setFontSize(12);
      doc.setFont(undefined, 'bold');
      yPos = addText('📝 NOTES GÉNÉRALES', margin, yPos);
      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');
      yPos = addText(data.notes.general, margin, yPos);
    }

    // === FOOTER ===
    const totalPages = data.schedule?.reduce((acc, scene) => acc + parseFloat(scene.pages || 0), 0) || 0;
    doc.setFontSize(8);
    doc.setFont(undefined, 'italic');
    doc.text('Tous les horaires sont sujets à changement', margin, pageHeight - 15);
    doc.text(`Pages script totales: ${totalPages.toFixed(1)}/8`, pageWidth - 60, pageHeight - 15);
    
    // Générer et télécharger
    const fileName = `CallSheet_${data.basicInfo.projectTitle.replace(/\s+/g, '_')}_${data.basicInfo.date}.pdf`;
    doc.save(fileName);
    
    resolve({
      success: true,
      fileName: fileName,
      method: 'web-pdf'
    });
    
  } catch (error) {
    reject(error);
  }
};

// Générateur HTML pour mobile/impression
const generateHTMLForPrint = (callSheetData) => {
  const { basicInfo, weather, locations, schedule, cast, notes } = callSheetData;
  
  return `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Call Sheet - ${basicInfo.projectTitle}</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { font-family: -apple-system, BlinkMacSystemFont, Arial, sans-serif; font-size: 11px; line-height: 1.4; color: #333; }
        
        @media print {
            @page { margin: 0.5in; size: A4; }
            body { font-size: 9px; }
            .no-print { display: none !important; }
        }
        
        @media screen {
            body { background: #f5f5f5; padding: 20px; }
            .container { background: white; max-width: 8.5in; margin: 0 auto; padding: 20px; box-shadow: 0 0 10px rgba(0,0,0,0.1); }
            .print-btn { background: #007AFF; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; margin: 10px 5px; }
        }
        
        .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #000; padding-bottom: 15px; margin-bottom: 20px; }
        .title { font-size: 18px; font-weight: bold; flex: 1; }
        .crew-call { font-size: 24px; font-weight: bold; border: 3px solid #000; border-radius: 50%; width: 60px; height: 60px; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; }
        .date-info { text-align: right; font-size: 12px; }
        
        .section { margin: 15px 0; }
        .section-title { background: #333; color: white; padding: 8px; font-weight: bold; text-transform: uppercase; }
        .weather { background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%); padding: 12px; border-radius: 8px; text-align: center; }
        .attention { background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%); border-left: 4px solid #ff9800; padding: 12px; border-radius: 0 8px 8px 0; }
        
        .locations-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 10px; }
        .location-item { background: #f8f9fa; padding: 10px; border-radius: 5px; border: 1px solid #dee2e6; }
        .location-title { font-weight: bold; color: #2196f3; margin-bottom: 5px; }
        
        .schedule-item, .cast-item { background: #f8f9fa; border: 1px solid #dee2e6; padding: 10px; margin: 5px 0; border-radius: 5px; }
        .scene-number { font-weight: bold; color: #2196f3; }
        .cast-name { font-weight: bold; }
        .cast-times { display: flex; justify-content: space-between; margin-top: 5px; font-size: 10px; }
        
        .footer { text-align: center; margin-top: 20px; font-size: 10px; color: #666; border-top: 1px solid #ddd; padding-top: 10px; }
    </style>
</head>
<body>
    <div class="no-print" style="text-align: center; margin-bottom: 20px;">
        <button class="print-btn" onclick="window.print()">🖨️ Imprimer / Sauver PDF</button>
        <button class="print-btn" onclick="window.close()">✖️ Fermer</button>
    </div>
    
    <div class="container">
        <div class="header">
            <div class="title">${basicInfo.projectTitle}</div>
            <div class="crew-call">${basicInfo.crewCall}<br><small>AM</small></div>
            <div class="date-info">
                <strong>${basicInfo.date}</strong><br>
                Jour ${basicInfo.shootingDay} de ${basicInfo.totalDays}<br>
                <small>Script: ${basicInfo.scriptVersion}</small>
            </div>
        </div>

        <div class="weather">
            <strong>${weather?.temp || '--'}°C - ${weather?.condition || 'N/A'}</strong><br>
            ☔ ${weather?.rainChance || 0}% | 💨 ${weather?.windSpeed || 0} km/h | 💧 ${weather?.humidity || 0}%<br>
            🌅 ${weather?.sunrise || '--'} | 🌇 ${weather?.sunset || '--'}
        </div>

        ${notes?.attention ? `
        <div class="attention">
            <strong>⚠️ ATTENTION:</strong> ${notes.attention}
        </div>
        ` : ''}

        <div class="section">
            <div class="section-title">📍 Lieux & Contacts</div>
            <div class="locations-grid">
                <div class="location-item">
                    <div class="location-title">🏢 Production Office</div>
                    <div>${locations?.productionOffice?.address || 'À définir'}</div>
                    ${locations?.productionOffice?.phone ? `<div>📞 ${locations.productionOffice.phone}</div>` : ''}
                </div>
                <div class="location-item">
                    <div class="location-title">🏥 Hôpital</div>
                    <div>${locations?.nearestHospital?.address || 'À définir'}</div>
                    ${locations?.nearestHospital?.phone ? `<div>📞 ${locations.nearestHospital.phone}</div>` : ''}
                </div>
                <div class="location-item">
                    <div class="location-title">🚗 Parking</div>
                    <div>${locations?.crewParking?.address || 'À définir'}</div>
                </div>
                <div class="location-item">
                    <div class="location-title">🏕️ Basecamp</div>
                    <div>${locations?.basecamp?.address || 'À définir'}</div>
                </div>
            </div>
        </div>

        <div class="section">
            <div class="section-title">📋 Planning du Jour</div>
            ${schedule?.map(scene => `
                <div class="schedule-item">
                    <div><span class="scene-number">Scène ${scene.number}</span> - ${scene.type}</div>
                    <div>${scene.description}</div>
                    <div><small>📍 ${scene.location} | ⏰ ${scene.timeRange} | 👥 ${scene.cast?.join(', ')} | 📄 ${scene.pages} pgs</small></div>
                </div>
            `).join('') || '<div style="text-align: center; color: #666;">Aucune scène programmée</div>'}
        </div>

        <div class="section">
            <div class="section-title">⭐ Distribution</div>
            ${cast?.map(actor => `
                <div class="cast-item">
                    <div class="cast-name">${actor.id}. ${actor.name} (${actor.character})</div>
                    <div class="cast-times">
                        <span>Status: ${actor.status}</span>
                        <span>Pickup: ${actor.pickup || '-'}</span>
                        <span>Call: ${actor.call}</span>
                        <span>Ready: ${actor.ready}</span>
                        <span>Wrap: ${actor.wrap || '-'}</span>
                    </div>
                    ${actor.notes ? `<div style="font-style: italic; margin-top: 5px; font-size: 10px;">Note: ${actor.notes}</div>` : ''}
                </div>
            `).join('') || '<div style="text-align: center; color: #666;">Aucun acteur programmé</div>'}
        </div>

        ${notes?.general ? `
        <div class="section">
            <div class="section-title">📝 Notes Générales</div>
            <div style="padding: 10px; background: #f8f9fa; border-radius: 5px;">${notes.general}</div>
        </div>
        ` : ''}

        <div class="footer">
            <strong>Tous les horaires sont sujets à changement</strong><br>
            Pages script totales: <strong>${schedule?.reduce((acc, scene) => acc + parseFloat(scene.pages || 0), 0).toFixed(1) || 0}/8</strong>
        </div>
    </div>
</body>
</html>`;
};

// === API PRINCIPALE ===

export const generateCallSheetPDF = async (callSheetData, options = {}) => {
  const { method = 'auto', shareAfterGeneration = false } = options;
  
  try {
    // Détection automatique de la meilleure méthode
    const isWeb = Platform.OS === 'web';
    const isMobile = Platform.OS === 'ios' || Platform.OS === 'android';
    const hasPrintAPI = Print && Print.printToFileAsync;
    
    let selectedMethod = method;
    if (method === 'auto') {
      if (isWeb) {
        selectedMethod = 'web-pdf';
      } else if (isMobile && hasPrintAPI) {
        selectedMethod = 'expo-print';
      } else {
        selectedMethod = 'html-print';
      }
    }
    
    console.log(`📄 Génération PDF - Méthode: ${selectedMethod}`);
    
    switch (selectedMethod) {
      case 'web-pdf':
        if (!isWeb) throw new Error('web-pdf uniquement disponible sur web');
        return await generateWebPDF(callSheetData);
        
      case 'expo-print':
        if (!hasPrintAPI) throw new Error('expo-print non disponible');
        const htmlContent = generateHTMLForPrint(callSheetData);
        const result = await Print.printToFileAsync({
          html: htmlContent,
          base64: false,
          width: 612,
          height: 792
        });
        
        if (shareAfterGeneration && Sharing && result?.uri) {
          await Sharing.shareAsync(result.uri, {
            mimeType: 'application/pdf',
            dialogTitle: 'Partager Call Sheet'
          });
        }
        
        return {
          success: true,
          uri: result?.uri,
          method: 'expo-print'
        };
        
      case 'html-print':
      default:
        const printHTML = generateHTMLForPrint(callSheetData);
        if (isWeb && window) {
          const newWindow = window.open('', '_blank', 'width=900,height=700');
          if (newWindow) {
            newWindow.document.write(printHTML);
            newWindow.document.close();
          }
        }
        return {
          success: true,
          method: 'html-print',
          message: 'HTML ouvert pour impression'
        };
    }
    
  } catch (error) {
    console.error('❌ Erreur génération PDF:', error);
    throw error;
  }
};

// Hook React pour utiliser le service
import { useState } from 'react';

export const useCallSheetPDF = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  const generatePDF = async (callSheetData, options = {}) => {
    setLoading(true);
    setError(null);
    
    try {
      const result = await generateCallSheetPDF(callSheetData, options);
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };
  
  return {
    generatePDF,
    loading,
    error
  };
};