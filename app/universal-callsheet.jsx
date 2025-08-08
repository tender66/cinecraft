// app/web-pdf-callsheet.jsx - Génération PDF directe sur web
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Alert, StyleSheet, ScrollView } from 'react-native';
import { Platform } from 'react-native';

const mockData = {
  basicInfo: {
    projectTitle: 'CineCraft - PDF Test',
    date: '2025-08-05',
    shootingDay: 1,
    totalDays: 15,
    crewCall: '07:00',
    scriptVersion: 'v1.2'
  },
  weather: {
    temp: 22,
    condition: 'Ensoleillé',
    rainChance: 10,
    windSpeed: 12,
    humidity: 65,
    sunrise: '6:15 AM',
    sunset: '8:45 PM'
  },
  locations: {
    productionOffice: {
      address: '123 Rue Principale, Montréal, QC',
      phone: '(514) 123-4567'
    },
    nearestHospital: {
      address: '456 Rue Urgence, Montréal, QC',
      phone: '(514) 911-1111'
    },
    crewParking: {
      address: 'Parking lot A, Montréal, QC',
      instructions: 'Stationnement gratuit'
    },
    basecamp: {
      address: '789 Rue Basecamp, Montréal, QC'
    }
  },
  schedule: [
    {
      number: '1A',
      type: 'EXT',
      description: 'Personnage principal arrive sur le plateau',
      location: 'Parc Mont-Royal',
      timeRange: '08:00-12:00',
      cast: ['1', '2'],
      pages: '2'
    },
    {
      number: '2B',
      type: 'INT',
      description: 'Dialogue important entre les protagonistes',
      location: 'Studio Montréal',
      timeRange: '14:00-18:00',
      cast: ['1', '3'],
      pages: '1.5'
    }
  ],
  cast: [
    {
      id: 1,
      name: 'Marie Dubois',
      character: 'Personnage Principal',
      status: 'W',
      pickup: '7:00 AM',
      call: '8:00 AM',
      ready: '8:30 AM',
      wrap: '6:00 PM',
      notes: 'Véhicule personnel'
    },
    {
      id: 2,
      name: 'Jean Martin',
      character: 'Personnage Secondaire',
      status: 'SW',
      pickup: '9:00 AM',
      call: '9:30 AM',
      ready: '10:00 AM',
      wrap: '4:00 PM',
      notes: 'Transport fourni'
    }
  ],
  notes: {
    attention: 'Attention: Tournage en extérieur. Prévoir vêtements chauds.',
    general: 'Tous les départements doivent être prêts 15 minutes avant.'
  }
};

// Générer PDF avec jsPDF (via CDN)
const generatePDFWithJsPDF = async (data) => {
  return new Promise((resolve, reject) => {
    // Charger jsPDF depuis CDN
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
    
    script.onload = () => {
      try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // Configuration
        const margin = 20;
        let yPos = margin;
        const pageWidth = doc.internal.pageSize.width;
        const maxWidth = pageWidth - (margin * 2);
        
        // Helper pour ajouter du texte avec retour à la ligne
        const addText = (text, x, y, options = {}) => {
          const fontSize = options.fontSize || 10;
          const maxWidth = options.maxWidth || (pageWidth - margin * 2);
          
          doc.setFontSize(fontSize);
          if (options.bold) doc.setFont(undefined, 'bold');
          else doc.setFont(undefined, 'normal');
          
          const lines = doc.splitTextToSize(text, maxWidth);
          doc.text(lines, x, y);
          
          return y + (lines.length * fontSize * 0.5);
        };
        
        // Header
        doc.setFontSize(18);
        doc.setFont(undefined, 'bold');
        doc.text(data.basicInfo.projectTitle, margin, yPos);
        
        // Crew Call (cercle)
        doc.circle(pageWidth - 40, yPos + 10, 15);
        doc.setFontSize(16);
        doc.text(data.basicInfo.crewCall, pageWidth - 50, yPos + 8);
        doc.setFontSize(8);
        doc.text('AM', pageWidth - 45, yPos + 15);
        
        // Date info
        doc.setFontSize(12);
        doc.setFont(undefined, 'normal');
        doc.text(data.basicInfo.date, pageWidth - 60, yPos + 25);
        doc.text(`Jour ${data.basicInfo.shootingDay} de ${data.basicInfo.totalDays}`, pageWidth - 60, yPos + 35);
        
        yPos += 50;
        
        // Ligne de séparation
        doc.line(margin, yPos, pageWidth - margin, yPos);
        yPos += 15;
        
        // Météo
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text('MÉTÉO', margin, yPos);
        yPos += 10;
        
        doc.setFontSize(10);
        doc.setFont(undefined, 'normal');
        yPos = addText(`${data.weather.temp}°C - ${data.weather.condition}`, margin, yPos);
        yPos = addText(`Pluie: ${data.weather.rainChance}% | Vent: ${data.weather.windSpeed} km/h | Humidité: ${data.weather.humidity}%`, margin, yPos);
        yPos = addText(`Lever: ${data.weather.sunrise} | Coucher: ${data.weather.sunset}`, margin, yPos);
        yPos += 15;
        
        // Attention
        if (data.notes.attention) {
          doc.setFillColor(255, 243, 224);
          doc.rect(margin, yPos - 5, maxWidth, 20, 'F');
          doc.setFontSize(10);
          doc.setFont(undefined, 'bold');
          doc.text('⚠️ ATTENTION:', margin + 5, yPos + 5);
          doc.setFont(undefined, 'normal');
          yPos = addText(data.notes.attention, margin + 5, yPos + 12, { maxWidth: maxWidth - 10 });
          yPos += 10;
        }
        
        // Lieux
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text('LIEUX & CONTACTS', margin, yPos);
        yPos += 10;
        
        doc.setFontSize(9);
        doc.setFont(undefined, 'normal');
        yPos = addText(`Production: ${data.locations.productionOffice.address}`, margin, yPos);
        yPos = addText(`Hôpital: ${data.locations.nearestHospital.address}`, margin, yPos);
        yPos = addText(`Parking: ${data.locations.crewParking.address}`, margin, yPos);
        yPos = addText(`Basecamp: ${data.locations.basecamp.address}`, margin, yPos);
        yPos += 15;
        
        // Planning
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text('PLANNING DU JOUR', margin, yPos);
        yPos += 10;
        
        // Tableau planning
        const planningHeaders = ['Scène', 'Description', 'Cast', 'Pages', 'Lieu'];
        const colWidths = [25, 80, 25, 20, 50];
        let xPos = margin;
        
        // Headers
        doc.setFillColor(240, 240, 240);
        doc.rect(margin, yPos - 5, maxWidth, 12, 'F');
        doc.setFontSize(8);
        doc.setFont(undefined, 'bold');
        
        planningHeaders.forEach((header, i) => {
          doc.text(header, xPos + 2, yPos + 3);
          xPos += colWidths[i];
        });
        yPos += 12;
        
        // Données planning
        doc.setFont(undefined, 'normal');
        data.schedule.forEach((scene, index) => {
          if (yPos > 250) { // Nouvelle page si nécessaire
            doc.addPage();
            yPos = margin;
          }
          
          xPos = margin;
          const rowData = [
            `${scene.number}\n${scene.type}`,
            scene.description,
            scene.cast.join(', '),
            scene.pages,
            `${scene.location}\n${scene.timeRange}`
          ];
          
          // Fond alterné
          if (index % 2 === 0) {
            doc.setFillColor(248, 249, 250);
            doc.rect(margin, yPos - 2, maxWidth, 15, 'F');
          }
          
          rowData.forEach((data, i) => {
            const lines = doc.splitTextToSize(data, colWidths[i] - 4);
            doc.text(lines, xPos + 2, yPos + 3);
            xPos += colWidths[i];
          });
          
          yPos += 15;
        });
        
        yPos += 10;
        
        // Distribution
        if (yPos > 200) {
          doc.addPage();
          yPos = margin;
        }
        
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text('DISTRIBUTION', margin, yPos);
        yPos += 10;
        
        // Tableau cast
        const castHeaders = ['ID', 'Nom', 'Personnage', 'Status', 'Call', 'Ready', 'Notes'];
        const castColWidths = [15, 30, 35, 20, 25, 25, 50];
        
        // Headers cast
        xPos = margin;
        doc.setFillColor(240, 240, 240);
        doc.rect(margin, yPos - 5, maxWidth, 12, 'F');
        doc.setFontSize(8);
        doc.setFont(undefined, 'bold');
        
        castHeaders.forEach((header, i) => {
          doc.text(header, xPos + 2, yPos + 3);
          xPos += castColWidths[i];
        });
        yPos += 12;
        
        // Données cast
        doc.setFont(undefined, 'normal');
        data.cast.forEach((actor, index) => {
          xPos = margin;
          const castData = [
            actor.id.toString(),
            actor.name,
            actor.character,
            actor.status,
            actor.call,
            actor.ready,
            actor.notes
          ];
          
          if (index % 2 === 0) {
            doc.setFillColor(248, 249, 250);
            doc.rect(margin, yPos - 2, maxWidth, 12, 'F');
          }
          
          castData.forEach((data, i) => {
            const lines = doc.splitTextToSize(data, castColWidths[i] - 4);
            doc.text(lines, xPos + 2, yPos + 3);
            xPos += castColWidths[i];
          });
          
          yPos += 12;
        });
        
        // Footer
        doc.setFontSize(8);
        doc.setFont(undefined, 'italic');
        doc.text('Tous les horaires sont sujets à changement', margin, doc.internal.pageSize.height - 20);
        doc.text(`Pages totales: ${data.schedule.reduce((acc, s) => acc + parseFloat(s.pages), 0)}/8`, pageWidth - 60, doc.internal.pageSize.height - 20);
        
        // Sauvegarder
        const fileName = `CallSheet_${data.basicInfo.projectTitle.replace(/\s+/g, '_')}_${data.basicInfo.date}.pdf`;
        doc.save(fileName);
        
        resolve(fileName);
        
      } catch (error) {
        reject(error);
      }
    };
    
    script.onerror = () => {
      reject(new Error('Impossible de charger jsPDF'));
    };
    
    document.head.appendChild(script);
  });
};

export default function WebPDFCallSheet() {
  const [loading, setLoading] = useState(false);

  const generateTruePDF = async () => {
    if (Platform.OS !== 'web') {
      Alert.alert('Info', 'Cette version est optimisée pour le web');
      return;
    }

    setLoading(true);
    
    try {
      const fileName = await generatePDFWithJsPDF(mockData);
      Alert.alert(
        'PDF Généré ! 🎉',
        `Fichier téléchargé: ${fileName}\n\nUn VRAI fichier PDF a été créé et téléchargé automatiquement.`
      );
    } catch (error) {
      console.error('Erreur PDF:', error);
      Alert.alert('Erreur', `Impossible de générer le PDF: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const generateHTMLMethod = () => {
    const html = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Call Sheet - ${mockData.basicInfo.projectTitle}</title>
    <style>
        body { font-family: Arial; padding: 20px; font-size: 12px; }
        .print-info { background: #e3f2fd; padding: 15px; border-radius: 8px; margin-bottom: 20px; text-align: center; }
        .header { display: flex; justify-content: space-between; border-bottom: 2px solid #000; padding-bottom: 15px; margin-bottom: 20px; }
        .title { font-size: 20px; font-weight: bold; }
        .crew-call { font-size: 28px; font-weight: bold; border: 3px solid #000; padding: 15px; border-radius: 50%; text-align: center; width: 80px; height: 80px; display: flex; flex-direction: column; justify-content: center; align-items: center; }
        @media print { .print-info { display: none; } body { margin: 0; font-size: 10px; } }
        @page { margin: 0.5in; }
    </style>
</head>
<body>
    <div class="print-info">
        <h3>📄 Pour obtenir un PDF:</h3>
        <p><strong>Ctrl+P</strong> (Windows) ou <strong>Cmd+P</strong> (Mac)</p>
        <p>Choisir "Enregistrer au format PDF" dans la destination</p>
    </div>
    
    <div class="header">
        <div class="title">${mockData.basicInfo.projectTitle}</div>
        <div class="crew-call">${mockData.basicInfo.crewCall}<br><small>AM</small></div>
        <div style="text-align: right;">
            <strong>${mockData.basicInfo.date}</strong><br>
            Jour ${mockData.basicInfo.shootingDay} de ${mockData.basicInfo.totalDays}
        </div>
    </div>
    
    <h3>Météo</h3>
    <p>${mockData.weather.temp}°C - ${mockData.weather.condition}</p>
    
    <h3>Planning</h3>
    ${mockData.schedule.map(s => `
        <div style="border: 1px solid #ddd; padding: 10px; margin: 5px 0;">
            <strong>Scène ${s.number} (${s.type})</strong><br>
            ${s.description}<br>
            <small>Cast: ${s.cast.join(', ')} | ${s.pages} pages | ${s.location}</small>
        </div>
    `).join('')}
    
    <h3>Distribution</h3>
    ${mockData.cast.map(a => `
        <div style="border: 1px solid #ddd; padding: 8px; margin: 3px 0;">
            <strong>${a.name}</strong> (${a.character}) - Call: ${a.call}<br>
            <small>${a.notes}</small>
        </div>
    `).join('')}
</body>
</html>`;

    const newWindow = window.open('', '_blank');
    if (newWindow) {
      newWindow.document.write(html);
      newWindow.document.close();
      Alert.alert(
        'Call Sheet HTML',
        'Utilisez Ctrl+P ou Cmd+P dans le nouvel onglet pour sauvegarder en PDF'
      );
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Génération PDF Web</Text>
        <Text style={styles.subtitle}>Deux méthodes pour obtenir un vrai PDF</Text>
      </View>

      <View style={styles.methodSection}>
        <Text style={styles.methodTitle}>🚀 Méthode 1: PDF Direct (jsPDF)</Text>
        <Text style={styles.methodDesc}>
          Génère et télécharge automatiquement un fichier PDF
        </Text>
        <TouchableOpacity 
          style={[styles.button, styles.primaryButton, loading && styles.loadingButton]} 
          onPress={generateTruePDF}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? '⏳ Génération PDF...' : '📄 Générer VRAI PDF'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.methodSection}>
        <Text style={styles.methodTitle}>🖨️ Méthode 2: HTML + Impression</Text>
        <Text style={styles.methodDesc}>
          Ouvre un onglet optimisé avec instructions pour PDF
        </Text>
        <TouchableOpacity 
          style={[styles.button, styles.secondaryButton]} 
          onPress={generateHTMLMethod}
        >
          <Text style={styles.buttonText}>📝 Générer HTML Imprimable</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.comparisonSection}>
        <Text style={styles.comparisonTitle}>📊 Comparaison des méthodes:</Text>
        
        <View style={styles.comparisonRow}>
          <Text style={styles.comparisonLabel}>PDF Direct:</Text>
          <Text style={styles.comparisonValue}>✅ Vrai PDF téléchargé automatiquement</Text>
        </View>
        
        <View style={styles.comparisonRow}>
          <Text style={styles.comparisonLabel}>HTML + Print:</Text>
          <Text style={styles.comparisonValue}>✅ Plus de contrôle sur mise en page</Text>
        </View>
        
        <View style={styles.comparisonRow}>
          <Text style={styles.comparisonLabel}>Qualité:</Text>
          <Text style={styles.comparisonValue}>📄 Les deux produisent des PDFs professionnels</Text>
        </View>
        
        <View style={styles.comparisonRow}>
          <Text style={styles.comparisonLabel}>Facilité:</Text>
          <Text style={styles.comparisonValue}>🚀 PDF Direct = 1 clic | HTML = Ctrl+P</Text>
        </View>
      </View>

      <View style={styles.infoSection}>
        <Text style={styles.infoTitle}>💡 Conseil:</Text>
        <Text style={styles.infoText}>
          Pour une intégration dans votre app, utilisez la <Text style={styles.bold}>Méthode 1 (PDF Direct)</Text> 
          qui télécharge automatiquement un fichier PDF sans intervention utilisateur.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    backgroundColor: '#6f42c1',
    padding: 30,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.9)',
  },
  methodSection: {
    backgroundColor: 'white',
    margin: 20,
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  methodTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  methodDesc: {
    fontSize: 14,
    color: '#666',
    marginBottom: 15,
    lineHeight: 20,
  },
  button: {
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  primaryButton: {
    backgroundColor: '#28a745',
  },
  secondaryButton: {
    backgroundColor: '#007bff',
  },
  loadingButton: {
    backgroundColor: '#6c757d',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  comparisonSection: {
    backgroundColor: 'white',
    margin: 20,
    marginTop: 0,
    padding: 20,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  comparisonTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  comparisonRow: {
    flexDirection: 'row',
    marginBottom: 10,
    alignItems: 'flex-start',
  },
  comparisonLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#495057',
    width: 100,
  },
  comparisonValue: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  infoSection: {
    backgroundColor: '#d1ecf1',
    margin: 20,
    marginTop: 0,
    padding: 20,
    borderRadius: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#bee5eb',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0c5460',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#0c5460',
    lineHeight: 20,
  },
  bold: {
    fontWeight: 'bold',
  },
});