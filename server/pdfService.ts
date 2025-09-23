import PDFDocument from 'pdfkit';

interface TaskData {
  id: string;
  name: string;
}

interface AuditData {
  tasks: TaskData[];
  impactRatings: Record<string, Record<string, number>>;
  readinessRatings: Record<string, Record<string, number>>;
  email: string;
}

export class PdfService {
  async generateAuditReport(auditData: AuditData): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      try {
        const doc = new PDFDocument({ 
          size: 'A4',
          margins: { top: 50, bottom: 50, left: 50, right: 50 }
        });
        
        const chunks: Buffer[] = [];
        
        doc.on('data', (chunk) => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));
        doc.on('error', reject);

        // Generate the PDF content
        this.createPdfContent(doc, auditData);
        
        doc.end();
      } catch (error) {
        reject(error);
      }
    });
  }

  private createPdfContent(doc: any, auditData: AuditData): void {
    const tasksWithScores = this.calculateTaskScores(auditData);
    const topTasks = tasksWithScores.slice(0, 3);
    const completionDate = new Date().toLocaleDateString();

    // Header
    doc.fillColor('#003a50')
       .fontSize(24)
       .text('AI-Automation Audit Report', { align: 'center' });
    
    doc.fillColor('#666')
       .fontSize(12)
       .text(`Generated on ${completionDate}`, { align: 'center' });
    
    doc.moveDown(2);

    // Summary section
    doc.fillColor('#003a50')
       .fontSize(16)
       .text('Executive Summary');
    
    doc.moveDown(0.5);
    doc.fillColor('#333')
       .fontSize(11)
       .text(`This audit analyzed ${auditData.tasks.length} tasks for automation potential. Your top automation opportunity is "${topTasks[0]?.name}" with a priority score of ${topTasks[0]?.priorityScore}.`);
    
    doc.moveDown(1.5);

    // Task rankings table
    doc.fillColor('#003a50')
       .fontSize(16)
       .text('Priority Task Rankings');
    
    doc.moveDown(0.5);
    
    let yPosition = doc.y;
    const itemHeight = 25;
    
    // Table headers
    doc.fillColor('#003a50')
       .fontSize(10)
       .text('Rank', 50, yPosition + 5)
       .text('Task Name', 100, yPosition + 5)
       .text('Impact', 350, yPosition + 5)
       .text('Readiness', 420, yPosition + 5)
       .text('Priority', 490, yPosition + 5);
    
    yPosition += itemHeight;
    
    // Table rows
    tasksWithScores.forEach((task, index) => {
      if (yPosition > 700) {
        doc.addPage();
        yPosition = 50;
      }
      
      doc.fillColor('#333')
         .fontSize(9)
         .text(`#${index + 1}`, 50, yPosition + 5)
         .text(task.name.substring(0, 30), 100, yPosition + 5)
         .text(task.impactScore.toString(), 350, yPosition + 5)
         .text(task.readinessScore.toString(), 420, yPosition + 5)
         .text(task.priorityScore.toString(), 490, yPosition + 5);
      
      yPosition += itemHeight;
    });

    // Top 3 recommendations
    doc.addPage();
    doc.fillColor('#003a50')
       .fontSize(16)
       .text('Top 3 Automation Opportunities');
    
    doc.moveDown(1);
    
    topTasks.forEach((task, index) => {
      doc.fillColor('#008e97')
         .fontSize(14)
         .text(`${index + 1}. ${task.name} (Score: ${task.priorityScore})`);
      
      doc.moveDown(0.3);
      doc.fillColor('#333')
         .fontSize(10)
         .text(`Impact Score: ${task.impactScore}/100 - ${this.getImpactDescription(task.impactScore)}`);
      
      doc.text(`Readiness Score: ${task.readinessScore}/100 - ${this.getReadinessDescription(task.readinessScore)}`);
      doc.text(`Quadrant: ${this.getQuadrant(task.impactScore, task.readinessScore)}`);
      
      doc.moveDown(1);
    });

    // Methodology section
    doc.addPage();
    doc.fillColor('#003a50')
       .fontSize(16)
       .text('Methodology');
    
    doc.moveDown(1);
    doc.fillColor('#333')
       .fontSize(11)
       .text('This audit evaluated each task across multiple dimensions:');
    
    doc.moveDown(0.5);
    doc.fontSize(12)
       .fillColor('#008e97')
       .text('Impact Factors (50% weight):');
    
    doc.fontSize(10)
       .fillColor('#333')
       .text('• Time Investment - How much time this task currently requires')
       .text('• Revenue Influence - Direct impact on business revenue')
       .text('• Output Value - Importance of the task\'s deliverables')
       .text('• Complexity - How complicated the current process is')
       .text('• Skill Requirements - Level of expertise needed')
       .text('• Ball-Drop Risk - Consequences if this task is missed');
    
    doc.moveDown(1);
    doc.fontSize(12)
       .fillColor('#008e97')
       .text('Readiness Factors (50% weight):');
    
    doc.fontSize(10)
       .fillColor('#333')
       .text('• Data Quality - How clean and structured your data is')
       .text('• Tool Availability - Whether automation tools exist')
       .text('• Process Clarity - How well-defined the current process is')
       .text('• Team Buy-in - Stakeholder support for automation');
  }

  private calculateTaskScores(auditData: AuditData): Array<{
    name: string;
    impactScore: number;
    readinessScore: number;
    priorityScore: number;
  }> {
    return auditData.tasks.map(task => {
      const impactRating = auditData.impactRatings[task.id] || {};
      const readinessRating = auditData.readinessRatings[task.id] || {};
      
      // Calculate impact score (6 factors, max 5 each = 30, scale to 100)
      const impactScore = Math.round(
        (Object.values(impactRating).reduce((sum: number, rating: any) => sum + rating, 0) / 30) * 100
      );
      
      // Calculate readiness score (4 factors, max 5 each = 20, scale to 100)  
      const readinessScore = Math.round(
        (Object.values(readinessRating).reduce((sum: number, rating: any) => sum + rating, 0) / 20) * 100
      );
      
      // Priority score is average of impact and readiness
      const priorityScore = Math.round((impactScore + readinessScore) / 2);
      
      return {
        name: task.name,
        impactScore,
        readinessScore,
        priorityScore
      };
    }).sort((a, b) => b.priorityScore - a.priorityScore);
  }

  private getImpactDescription(score: number): string {
    if (score >= 80) return "Very high business impact potential";
    if (score >= 60) return "High business impact potential"; 
    if (score >= 40) return "Moderate business impact potential";
    return "Lower business impact potential";
  }

  private getReadinessDescription(score: number): string {
    if (score >= 80) return "Very ready for automation";
    if (score >= 60) return "Ready for automation with minimal preparation";
    if (score >= 40) return "Needs some preparation before automation";
    return "Requires significant preparation before automation";
  }

  private getQuadrant(impact: number, readiness: number): string {
    if (impact >= 50 && readiness >= 50) return "High Impact, High Readiness (Automate Now)";
    if (impact >= 50 && readiness < 50) return "High Impact, Low Readiness (Prepare for Automation)";
    if (impact < 50 && readiness >= 50) return "Low Impact, High Readiness (Quick Wins)";
    return "Low Impact, Low Readiness (Deprioritize)";
  }
}

export const pdfService = new PdfService();