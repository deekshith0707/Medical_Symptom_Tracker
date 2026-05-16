import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import jsPDF from 'jspdf';
import { format, subDays } from 'date-fns';

const prisma = new PrismaClient();

const summarySchema = z.object({
  doctorName: z.string().min(1),
  visitDate: z.string().transform((str) => new Date(str)),
  daysToInclude: z.number().min(1).max(365).default(30),
  notes: z.string().optional(),
});

export async function POST(request: NextRequest) {
  try {
    const userId = request.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { doctorName, visitDate, daysToInclude, notes } = summarySchema.parse(body);

    // Get user information
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { name: true, email: true },
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Get symptoms for the specified time range
    const symptoms = await prisma.symptom.findMany({
      where: {
        userId,
        date: {
          gte: subDays(new Date(visitDate), daysToInclude),
          lte: new Date(visitDate),
        },
      },
      orderBy: { date: 'desc' },
    });

    // Calculate statistics
    const stats = {
      totalDays: symptoms.length,
      avgPain: symptoms.length > 0 ? (symptoms.reduce((sum, s) => sum + s.painLevel, 0) / symptoms.length).toFixed(1) : 'N/A',
      avgMood: symptoms.length > 0 ? (symptoms.reduce((sum, s) => sum + s.mood, 0) / symptoms.length).toFixed(1) : 'N/A',
      avgHeartRate: symptoms.filter(s => s.heartRate).length > 0 
        ? Math.round(symptoms.filter(s => s.heartRate).reduce((sum, s) => sum + s.heartRate!, 0) / symptoms.filter(s => s.heartRate).length)
        : null,
      avgTemperature: symptoms.filter(s => s.temperature).length > 0
        ? ((symptoms.filter(s => s.temperature).reduce((sum, s) => sum + s.temperature!, 0) / symptoms.filter(s => s.temperature).length)).toFixed(1)
        : null,
      maxPain: symptoms.length > 0 ? Math.max(...symptoms.map(s => s.painLevel)) : 0,
      minMood: symptoms.length > 0 ? Math.min(...symptoms.map(s => s.mood)) : 0,
    };

    // Generate PDF
    const pdf = new jsPDF();
    let yPosition = 20;

    // Helper function to add new page if needed
    const checkPageBreak = (requiredSpace: number) => {
      if (yPosition + requiredSpace > 280) {
        pdf.addPage();
        yPosition = 20;
      }
    };

    // Header
    pdf.setFontSize(20);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Medical Symptom Summary', 20, yPosition);
    yPosition += 15;

    // Patient and Doctor Info
    pdf.setFontSize(12);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Patient: ${user.name}`, 20, yPosition);
    yPosition += 8;
    pdf.text(`Email: ${user.email}`, 20, yPosition);
    yPosition += 8;
    pdf.text(`Doctor: ${doctorName}`, 20, yPosition);
    yPosition += 8;
    pdf.text(`Visit Date: ${format(new Date(visitDate), 'MMMM d, yyyy')}`, 20, yPosition);
    yPosition += 8;
    pdf.text(`Report Period: Last ${daysToInclude} days`, 20, yPosition);
    yPosition += 15;

    // Statistics Section
    checkPageBreak(40);
    pdf.setFontSize(14);
    pdf.setFont('helvetica', 'bold');
    pdf.text('Summary Statistics', 20, yPosition);
    yPosition += 10;

    pdf.setFontSize(10);
    pdf.setFont('helvetica', 'normal');
    pdf.text(`Total days with symptoms recorded: ${stats.totalDays}`, 20, yPosition);
    yPosition += 6;
    pdf.text(`Average pain level: ${stats.avgPain}/10`, 20, yPosition);
    yPosition += 6;
    pdf.text(`Average mood: ${stats.avgMood}/10`, 20, yPosition);
    yPosition += 6;
    if (stats.avgHeartRate) {
      pdf.text(`Average heart rate: ${stats.avgHeartRate} bpm`, 20, yPosition);
      yPosition += 6;
    }
    if (stats.avgTemperature) {
      pdf.text(`Average temperature: ${stats.avgTemperature}°F`, 20, yPosition);
      yPosition += 6;
    }
    pdf.text(`Highest pain level reported: ${stats.maxPain}/10`, 20, yPosition);
    yPosition += 6;
    pdf.text(`Lowest mood reported: ${stats.minMood}/10`, 20, yPosition);
    yPosition += 15;

    // Additional Notes
    if (notes) {
      checkPageBreak(30);
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Additional Notes', 20, yPosition);
      yPosition += 10;
      
      pdf.setFontSize(10);
      pdf.setFont('helvetica', 'normal');
      const splitNotes = pdf.splitTextToSize(notes, 170);
      pdf.text(splitNotes, 20, yPosition);
      yPosition += splitNotes.length * 5 + 15;
    }

    // Detailed Symptom Log
    if (symptoms.length > 0) {
      checkPageBreak(30);
      pdf.setFontSize(14);
      pdf.setFont('helvetica', 'bold');
      pdf.text('Detailed Symptom Log', 20, yPosition);
      yPosition += 10;

      symptoms.forEach((symptom, index) => {
        checkPageBreak(40);
        
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'bold');
        pdf.text(`${format(new Date(symptom.date), 'MMM d, yyyy')}`, 20, yPosition);
        yPosition += 6;

        pdf.setFont('helvetica', 'normal');
        pdf.text(`Pain: ${symptom.painLevel}/10 | Mood: ${symptom.mood}/10`, 25, yPosition);
        yPosition += 5;

        const vitals = [];
        if (symptom.heartRate) vitals.push(`HR: ${symptom.heartRate} bpm`);
        if (symptom.temperature) vitals.push(`Temp: ${symptom.temperature}°F`);
        if (symptom.bloodPressureSystolic && symptom.bloodPressureDiastolic) {
          vitals.push(`BP: ${symptom.bloodPressureSystolic}/${symptom.bloodPressureDiastolic}`);
        }
        if (symptom.weight) vitals.push(`Weight: ${symptom.weight} lbs`);

        if (vitals.length > 0) {
          pdf.text(`Vitals: ${vitals.join(' | ')}`, 25, yPosition);
          yPosition += 5;
        }

        if (symptom.notes) {
          pdf.text(`Notes: ${symptom.notes}`, 25, yPosition);
          yPosition += 5;
        }

        yPosition += 3;
      });
    }

    // Footer
    const pdfBuffer = Buffer.from(pdf.output('arraybuffer'));

    // Save visit summary to database
    const visitSummary = await prisma.visitSummary.create({
      data: {
        userId,
        doctorName,
        visitDate: new Date(visitDate),
        summary: JSON.stringify({ stats, totalSymptoms: symptoms.length }),
      },
    });

    return NextResponse.json({
      success: true,
      summaryId: visitSummary.id,
      pdfData: pdfBuffer.toString('base64'),
      message: 'Visit summary generated successfully',
    });
  } catch (error) {
    console.error('Error generating visit summary:', error);
    return NextResponse.json(
      { error: 'Failed to generate visit summary' },
      { status: 500 }
    );
  }
}
