import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertAuditResultSchema, createTaskSchema } from "@shared/schema";
import { hubspotService, HubSpotService } from "./hubspotService";
import { emailService } from "./emailService";
import { pdfService } from "./pdfService";
import { z } from "zod";

// Schema for creating audit results with tasks
const createAuditSchema = z.object({
  title: z.string().min(1, "Title is required"),
  tasks: z.array(createTaskSchema),
});

// Schema for PDF export request
const exportPdfSchema = z.object({
  email: z.string().email("Valid email is required"),
  tasks: z.array(z.object({
    id: z.string(),
    name: z.string(),
  })),
  impactRatings: z.record(z.record(z.number())),
  readinessRatings: z.record(z.record(z.number())),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Health check route for deployment verification
  app.get('/health', (_req, res) => {
    res.status(200).json({ 
      status: 'ok', 
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      env: process.env.NODE_ENV || 'development'
    });
  });

  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Audit results routes
  app.post('/api/audit-results', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = createAuditSchema.parse(req.body);
      
      const auditResult = await storage.createAuditResult(
        userId,
        validatedData.title,
        validatedData.tasks
      );
      
      res.json(auditResult);
    } catch (error) {
      console.error("Error creating audit result:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create audit result" });
      }
    }
  });

  app.get('/api/audit-results', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const auditResults = await storage.getUserAuditResults(userId);
      res.json(auditResults);
    } catch (error) {
      console.error("Error fetching audit results:", error);
      res.status(500).json({ message: "Failed to fetch audit results" });
    }
  });

  app.get('/api/audit-results/:id', isAuthenticated, async (req: any, res) => {
    try {
      const auditResult = await storage.getAuditResult(req.params.id);
      if (!auditResult) {
        return res.status(404).json({ message: "Audit result not found" });
      }
      
      // Check if user owns this audit result
      const userId = req.user.claims.sub;
      if (auditResult.userId !== userId) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      res.json(auditResult);
    } catch (error) {
      console.error("Error fetching audit result:", error);
      res.status(500).json({ message: "Failed to fetch audit result" });
    }
  });

  app.delete('/api/audit-results/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const success = await storage.deleteAuditResult(req.params.id, userId);
      
      if (!success) {
        return res.status(404).json({ message: "Audit result not found or access denied" });
      }
      
      res.json({ message: "Audit result deleted successfully" });
    } catch (error) {
      console.error("Error deleting audit result:", error);
      res.status(500).json({ message: "Failed to delete audit result" });
    }
  });

  // Automation request endpoint
  app.post('/api/request-automation-help', async (req, res) => {
    try {
      const validatedData = exportPdfSchema.parse(req.body);
      console.log(`Processing automation request for ${validatedData.email}`);
      
      // Extract top 3 tasks for HubSpot
      const topTasks = HubSpotService.extractTopTasks(
        validatedData.tasks,
        validatedData.impactRatings,
        validatedData.readinessRatings
      );
      
      // Create HubSpot contact with automation request data (run in background)
      hubspotService.createOrUpdateContact({
        email: validatedData.email,
        auto_save_option: 'AUTOMATION_REQUEST',
        audit_request_quote: 'yes',
        auto_1_name: topTasks[0]?.name,
        auto_1_score: topTasks[0]?.priorityIndex,
        auto_2_name: topTasks[1]?.name,
        auto_2_score: topTasks[1]?.priorityIndex,
        auto_3_name: topTasks[2]?.name,
        auto_3_score: topTasks[2]?.priorityIndex,
        auto_completion_date: new Date().toISOString().split('T')[0], // YYYY-MM-DD format
      }).catch(error => {
        console.warn('HubSpot contact creation failed (non-blocking):', error.message);
      });
      
      // Generate PDF report
      console.log('Generating PDF report for automation request...');
      const pdfBuffer = await pdfService.generateAuditReport({
        tasks: validatedData.tasks,
        impactRatings: validatedData.impactRatings,
        readinessRatings: validatedData.readinessRatings,
        email: validatedData.email
      });
      
      // Send email with PDF attachment to L2 Digital team
      console.log('Sending automation request email to L2 Digital team...');
      const emailSent = await emailService.sendAutomationRequestToTeam(
        validatedData.email,
        pdfBuffer,
        { topTasks, email: validatedData.email }
      );
      
      if (emailSent) {
        console.log(`Automation request successfully sent for ${validatedData.email}`);
        res.json({ 
          message: "Thanks for sending us your report. We'll be in contact soon.",
          email: validatedData.email 
        });
      } else {
        console.error('Automation request email sending failed');
        res.status(500).json({ message: "There was an issue sending your report. Please email keith@l2-digital.com directly for questions or help building your automations." });
      }
    } catch (error) {
      console.error("Error processing automation request:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "There was an issue sending your report. Please email keith@l2-digital.com directly for questions or help building your automations." });
      }
    }
  });

  // PDF export endpoint
  app.post('/api/export-pdf', async (req, res) => {
    try {
      const validatedData = exportPdfSchema.parse(req.body);
      console.log(`Processing PDF export request for ${validatedData.email}`);
      
      // Extract top 3 tasks for HubSpot
      const topTasks = HubSpotService.extractTopTasks(
        validatedData.tasks,
        validatedData.impactRatings,
        validatedData.readinessRatings
      );
      
      // Create HubSpot contact with PDF export data (run in background)
      hubspotService.createOrUpdateContact({
        email: validatedData.email,
        auto_save_option: 'PDF',
        auto_1_name: topTasks[0]?.name,
        auto_1_score: topTasks[0]?.priorityIndex,
        auto_2_name: topTasks[1]?.name,
        auto_2_score: topTasks[1]?.priorityIndex,
        auto_3_name: topTasks[2]?.name,
        auto_3_score: topTasks[2]?.priorityIndex,
        auto_completion_date: new Date().toISOString().split('T')[0], // YYYY-MM-DD format
      }).catch(error => {
        console.warn('HubSpot contact creation failed (non-blocking):', error.message);
      });
      
      // Generate PDF report
      console.log('Generating PDF report...');
      const pdfBuffer = await pdfService.generateAuditReport({
        tasks: validatedData.tasks,
        impactRatings: validatedData.impactRatings,
        readinessRatings: validatedData.readinessRatings,
        email: validatedData.email
      });
      
      // Send email with PDF attachment
      console.log('Sending email with PDF attachment...');
      const emailSent = await emailService.sendPdfReport(
        validatedData.email,
        pdfBuffer,
        { topTasks, email: validatedData.email }
      );
      
      if (emailSent) {
        console.log(`PDF report successfully sent to ${validatedData.email}`);
        res.json({ 
          message: "PDF export request processed successfully",
          email: validatedData.email 
        });
      } else {
        console.error('Email sending failed');
        res.status(500).json({ message: "Failed to send PDF report via email" });
      }
    } catch (error) {
      console.error("Error processing PDF export:", error);
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to process PDF export" });
      }
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
