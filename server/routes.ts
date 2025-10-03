import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { openaiService } from "./services/openai";
import { evaluationService } from "./services/evaluator";
import { z } from "zod";
import { insertCaseSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);

  // WebSocket server for real-time voice communication
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws) => {
    console.log('New WebSocket connection');
    
    ws.on('message', async (message) => {
      try {
        const data = JSON.parse(message.toString());
        
        if (data.type === 'voice_interaction') {
          // Handle voice interaction
          const { audio, caseContext, conversationHistory } = data.payload || {};
          
          // Validate required fields
          if (!caseContext || !caseContext.caseId) {
            ws.send(JSON.stringify({ 
              type: 'error',
              payload: { message: 'Missing case context' }
            }));
            return;
          }

          if (!audio) {
            ws.send(JSON.stringify({ 
              type: 'error',
              payload: { message: 'Missing audio data' }
            }));
            return;
          }
          
          // Get case data
          const case_ = await storage.getCase(caseContext.caseId);
          if (!case_) {
            ws.send(JSON.stringify({ 
              type: 'error',
              payload: { message: 'Case not found' }
            }));
            return;
          }

          // Transcribe audio
          const audioBuffer = Buffer.from(audio, 'base64');
          const userMessage = await openaiService.transcribeAudio(audioBuffer);

          if (!userMessage || userMessage.trim() === '') {
            console.warn('Empty transcription received for audio');
            ws.send(JSON.stringify({ 
              type: 'error',
              payload: { message: 'Could not transcribe audio' }
            }));
            return;
          }

          // Generate patient response
          const response = await openaiService.generatePatientResponse(
            userMessage,
            case_.patientData,
            conversationHistory || []
          );

          // Generate speech audio
          const responseAudioBuffer = await openaiService.generateSpeech(response.text);
          
          ws.send(JSON.stringify({
            type: 'voice_response',
            payload: {
              text: response.text,
              emotion: response.emotion,
              nonVerbalCues: response.nonVerbalCues,
              audioBuffer: Array.from(new Uint8Array(responseAudioBuffer)),
              userMessage: userMessage
            }
          }));
        }
      } catch (error) {
        console.error('WebSocket error:', error);
        ws.send(JSON.stringify({ 
          type: 'error',
          payload: { message: 'Processing failed' }
        }));
      }
    });

    ws.on('close', () => {
      console.log('WebSocket connection closed');
    });
  });

  // REST API routes
  
  // Get user profile and progress
  app.get("/api/user/:id", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const progress = await storage.getUserProgress(user.id);
      res.json({ user, progress });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch user data" });
    }
  });

  // Get cases with optional filtering
  app.get("/api/cases", async (req, res) => {
    try {
      const { category, yearLevel, clerkship } = req.query;
      const cases = await storage.getCases({
        category: category as string,
        yearLevel: yearLevel as string,
        clerkship: clerkship as string
      });
      res.json(cases);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch cases" });
    }
  });

  // Get specific case
  app.get("/api/cases/:id", async (req, res) => {
    try {
      const case_ = await storage.getCase(req.params.id);
      if (!case_) {
        return res.status(404).json({ error: "Case not found" });
      }
      res.json(case_);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch case" });
    }
  });

  // Create new case
  app.post("/api/cases", async (req, res) => {
    try {
      const caseData = insertCaseSchema.parse(req.body);
      const newCase = await storage.createCase(caseData);
      res.status(201).json(newCase);
    } catch (error) {
      console.error('Case creation error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid case data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to create case" });
    }
  });

  // Update existing case
  app.patch("/api/cases/:id", async (req, res) => {
    try {
      const caseData = insertCaseSchema.partial().parse(req.body);
      const updatedCase = await storage.updateCase(req.params.id, caseData);
      if (!updatedCase) {
        return res.status(404).json({ error: "Case not found" });
      }
      res.json(updatedCase);
    } catch (error) {
      console.error('Case update error:', error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: "Invalid case data", details: error.errors });
      }
      res.status(500).json({ error: "Failed to update case" });
    }
  });

  // Delete case
  app.delete("/api/cases/:id", async (req, res) => {
    try {
      await storage.deleteCase(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error('Case deletion error:', error);
      res.status(500).json({ error: "Failed to delete case" });
    }
  });

  // Start new encounter
  const startEncounterSchema = z.object({
    userId: z.string(),
    caseId: z.string()
  });

  app.post("/api/encounters", async (req, res) => {
    try {
      const { userId, caseId } = startEncounterSchema.parse(req.body);
      
      const case_ = await storage.getCase(caseId);
      if (!case_) {
        return res.status(404).json({ error: "Case not found" });
      }

      const encounter = await storage.createEncounter({
        userId,
        caseId,
        status: "in_progress",
        transcript: [],
        physicalExams: [],
        orderedTests: [],
        patientNote: {},
        encounterEndTime: null,
        documentationEndTime: null
      });

      res.json(encounter);
    } catch (error) {
      res.status(500).json({ error: "Failed to create encounter" });
    }
  });

  // Update encounter
  app.patch("/api/encounters/:id", async (req, res) => {
    try {
      const updates = req.body;
      const encounter = await storage.updateEncounter(req.params.id, updates);
      
      if (!encounter) {
        return res.status(404).json({ error: "Encounter not found" });
      }

      res.json(encounter);
    } catch (error) {
      res.status(500).json({ error: "Failed to update encounter" });
    }
  });

  // Complete encounter and start evaluation
  app.post("/api/encounters/:id/complete", async (req, res) => {
    try {
      const encounter = await storage.getEncounter(req.params.id);
      if (!encounter) {
        return res.status(404).json({ error: "Encounter not found" });
      }

      const case_ = await storage.getCase(encounter.caseId);
      if (!case_) {
        return res.status(404).json({ error: "Case not found" });
      }

      // Update encounter status
      const completedEncounter = await storage.updateEncounter(req.params.id, {
        status: "completed",
        documentationEndTime: new Date()
      });

      // Perform evaluation
      const evaluationResult = await evaluationService.evaluateEncounter(encounter, case_);
      
      const evaluation = await storage.createEvaluation({
        encounterId: encounter.id,
        overallScore: evaluationResult.overallScore,
        domainScores: evaluationResult.domainScores,
        criticalActionsCompleted: evaluationResult.criticalActionsCompleted,
        feedback: evaluationResult.feedback,
        aiEvaluation: evaluationResult
      });

      // Update user progress
      const currentProgress = await storage.getUserProgress(encounter.userId);
      const newProgress = {
        ...currentProgress,
        totalCasesCompleted: (currentProgress?.totalCasesCompleted || 0) + 1,
        totalCasesAttempted: (currentProgress?.totalCasesAttempted || 0) + 1,
        averageScore: Math.round(
          ((currentProgress?.averageScore || 0) * (currentProgress?.totalCasesCompleted || 0) + evaluationResult.overallScore) 
          / ((currentProgress?.totalCasesCompleted || 0) + 1)
        ),
        lastActivity: new Date(),
        updatedAt: new Date()
      };

      await storage.updateUserProgress(encounter.userId, newProgress);

      res.json({ encounter: completedEncounter, evaluation });
    } catch (error) {
      console.error('Error completing encounter:', error);
      res.status(500).json({ error: "Failed to complete encounter" });
    }
  });

  // Get encounter evaluation
  app.get("/api/encounters/:id/evaluation", async (req, res) => {
    try {
      const evaluation = await storage.getEvaluationByEncounterId(req.params.id);
      if (!evaluation) {
        return res.status(404).json({ error: "Evaluation not found" });
      }
      res.json(evaluation);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch evaluation" });
    }
  });

  // Get user's encounter history
  app.get("/api/users/:userId/encounters", async (req, res) => {
    try {
      const encounters = await storage.getUserEncounters(req.params.userId);
      res.json(encounters);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch encounters" });
    }
  });

  // Transcribe audio
  app.post("/api/transcribe", async (req, res) => {
    try {
      const audioBuffer = Buffer.from(req.body.audio, 'base64');
      const transcription = await openaiService.transcribeAudio(audioBuffer);
      res.json({ text: transcription });
    } catch (error) {
      console.error('Transcription error:', error);
      res.status(500).json({ error: "Failed to transcribe audio" });
    }
  });

  return httpServer;
}
