import { useState, useEffect } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { VoiceInterface } from "@/components/voice-interface";
import { Timer } from "@/components/timer";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  Heart, 
  Stethoscope, 
  Activity, 
  FileText, 
  Save, 
  Play, 
  Pause, 
  Square,
  ChevronRight,
  Clock,
  User,
  AlertCircle,
  CheckCircle,
  TestTubeDiagonal,
  Radiation
} from "lucide-react";
import { type CaseData, type VitalSigns, type PhysicalExam, type DiagnosticOrder } from "@/types/case";

interface EncounterData {
  id: string;
  userId: string;
  caseId: string;
  status: 'in_progress' | 'documentation' | 'completed';
  startTime: Date;
  encounterEndTime?: Date;
  documentationEndTime?: Date;
  transcript: Array<{
    role: 'student' | 'patient';
    content: string;
    timestamp: Date;
  }>;
  physicalExams: PhysicalExam[];
  orderedTests: DiagnosticOrder[];
  patientNote: {
    hpi?: string;
    ros?: string;
    physicalExam?: string;
    assessment?: string;
    plan?: string;
  };
}

export default function ActiveCase() {
  const { id } = useParams();
  const { toast } = useToast();
  const [currentPhase, setCurrentPhase] = useState<'encounter' | 'documentation' | 'completed'>('encounter');
  const [encounterId, setEncounterId] = useState<string>('');
  const [transcript, setTranscript] = useState<Array<{
    role: 'student' | 'patient';
    content: string;
    timestamp: Date;
  }>>([]);
  const [completedExams, setCompletedExams] = useState<PhysicalExam[]>([]);
  const [orderedTests, setOrderedTests] = useState<DiagnosticOrder[]>([]);
  const [patientNote, setPatientNote] = useState({
    hpi: '',
    ros: '',
    physicalExam: '',
    assessment: '',
    plan: ''
  });

  const { data: caseData, isLoading } = useQuery<CaseData>({
    queryKey: ['/api/cases', id],
  });

  // Start encounter mutation
  const startEncounterMutation = useMutation({
    mutationFn: async (data: { userId: string; caseId: string }) => {
      const response = await apiRequest('POST', '/api/encounters', data);
      return response.json();
    },
    onSuccess: (data: EncounterData) => {
      setEncounterId(data.id);
      toast({
        title: "Encounter Started",
        description: "Begin your patient interaction now.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to start encounter. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Update encounter mutation
  const updateEncounterMutation = useMutation({
    mutationFn: async (data: Partial<EncounterData>) => {
      const response = await apiRequest('PATCH', `/api/encounters/${encounterId}`, data);
      return response.json();
    }
  });

  // Complete encounter mutation
  const completeEncounterMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', `/api/encounters/${encounterId}/complete`, {});
      return response.json();
    },
    onSuccess: () => {
      setCurrentPhase('completed');
      toast({
        title: "Case Complete",
        description: "Your evaluation is being generated...",
      });
      // Redirect to results after a brief delay
      setTimeout(() => {
        window.location.href = `/results/${encounterId}`;
      }, 2000);
    },
    onError: () => {
      toast({
        title: "Error", 
        description: "Failed to complete encounter. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Start encounter on component mount
  useEffect(() => {
    if (caseData && !encounterId) {
      startEncounterMutation.mutate({
        userId: 'user-001', // TODO: Get from auth context
        caseId: id!
      });
    }
  }, [caseData, encounterId]);

  const handleTranscriptUpdate = (message: { role: 'student' | 'patient'; content: string; timestamp: Date }) => {
    setTranscript(prev => [...prev, message]);
    
    if (encounterId) {
      updateEncounterMutation.mutate({
        transcript: [...transcript, message]
      });
    }
  };

  const handlePhysicalExam = (system: string) => {
    if (!caseData) return;

    const examFindings = caseData.examFindings as Record<string, string>;
    const findings = examFindings[system] || `${system} exam completed - normal findings`;
    
    const newExam: PhysicalExam = {
      system,
      findings,
      completed: true,
      timestamp: new Date()
    };

    setCompletedExams(prev => [...prev, newExam]);
    
    if (encounterId) {
      updateEncounterMutation.mutate({
        physicalExams: [...completedExams, newExam]
      });
    }

    toast({
      title: "Physical Exam Completed",
      description: `${system} examination findings recorded.`,
    });
  };

  const handleOrderTest = (testType: string, testName: string) => {
    if (!caseData) return;

    const labResults = caseData.labResults as Record<string, string>;
    const result = labResults[testName.toLowerCase()] || 'Results pending...';
    
    const newTest: DiagnosticOrder = {
      type: testType as 'lab' | 'imaging' | 'ecg' | 'other',
      name: testName,
      result: testType === 'ecg' ? result : undefined,
      completed: testType === 'ecg',
      timestamp: new Date()
    };

    setOrderedTests(prev => [...prev, newTest]);
    
    if (encounterId) {
      updateEncounterMutation.mutate({
        orderedTests: [...orderedTests, newTest]
      });
    }

    toast({
      title: "Test Ordered",
      description: `${testName} has been ordered.`,
    });

    // Simulate results becoming available after delay
    if (testType === 'lab') {
      setTimeout(() => {
        setOrderedTests(prev => prev.map(test => 
          test.name === testName && !test.completed
            ? { ...test, result, completed: true }
            : test
        ));
      }, 3000);
    }
  };

  const handlePhaseComplete = (phase: 'encounter' | 'documentation') => {
    if (phase === 'encounter') {
      setCurrentPhase('documentation');
      if (encounterId) {
        updateEncounterMutation.mutate({
          status: 'documentation',
          encounterEndTime: new Date()
        });
      }
    } else if (phase === 'documentation') {
      // Update patient note before completing
      if (encounterId) {
        updateEncounterMutation.mutate({
          patientNote,
          documentationEndTime: new Date()
        });
      }
      completeEncounterMutation.mutate();
    }
  };

  const handleProceedToDocumentation = () => {
    setCurrentPhase('documentation');
    if (encounterId) {
      updateEncounterMutation.mutate({
        status: 'documentation',
        encounterEndTime: new Date()
      });
    }
  };

  const handleSaveProgress = () => {
    if (encounterId) {
      updateEncounterMutation.mutate({
        transcript,
        physicalExams: completedExams,
        orderedTests,
        patientNote
      });
      toast({
        title: "Progress Saved",
        description: "Your work has been saved successfully.",
      });
    }
  };

  if (isLoading) {
    return (
      <div className="animate-pulse space-y-6">
        <Card>
          <CardContent className="p-6">
            <div className="h-8 bg-muted rounded mb-4" />
            <div className="h-4 bg-muted rounded w-2/3" />
          </CardContent>
        </Card>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="h-64 bg-muted rounded" />
            <div className="h-32 bg-muted rounded" />
          </div>
          <div className="space-y-6">
            <div className="h-48 bg-muted rounded" />
            <div className="h-48 bg-muted rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className="text-center py-8">
        <AlertCircle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-foreground mb-2">Case Not Found</h2>
        <p className="text-muted-foreground">The requested case could not be loaded.</p>
      </div>
    );
  }

  const vitals: VitalSigns = caseData.examFindings.vitals || {};

  return (
    <div className="space-y-6">
      {/* Case Header with Timer */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2" data-testid="text-case-title">
                {caseData.title}
              </h2>
              <p className="text-sm text-muted-foreground" data-testid="text-patient-demographics">
                {caseData.patientData.demographics} presenting with {caseData.chiefComplaint.toLowerCase()}
              </p>
            </div>
            <div className="flex items-center gap-6">
              <Timer
                phase={currentPhase}
                encounterDuration={caseData.encounterDuration}
                documentationDuration={caseData.documentationDuration}
                onPhaseComplete={handlePhaseComplete}
              />
            </div>
          </div>
          
          {/* Phase Progress */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                currentPhase === 'encounter' ? 'bg-primary text-primary-foreground' : 
                currentPhase !== 'encounter' ? 'bg-green-500 text-white' : 'bg-muted text-muted-foreground'
              }`}>
                1
              </div>
              <span className={`text-sm font-medium ${
                currentPhase === 'encounter' ? 'text-primary' : 'text-muted-foreground'
              }`}>
                Patient Encounter
              </span>
            </div>
            <div className="flex-1 h-1 bg-muted/30 rounded-full">
              <div 
                className="h-1 bg-primary rounded-full transition-all duration-300"
                style={{ width: currentPhase !== 'encounter' ? '100%' : '70%' }}
              />
            </div>
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                currentPhase === 'documentation' ? 'bg-primary text-primary-foreground' :
                currentPhase === 'completed' ? 'bg-green-500 text-white' : 'bg-muted text-muted-foreground'
              }`}>
                2
              </div>
              <span className={`text-sm font-medium ${
                currentPhase === 'documentation' ? 'text-primary' : 'text-muted-foreground'
              }`}>
                Documentation
              </span>
            </div>
            <div className="flex-1 h-1 bg-muted/30 rounded-full">
              <div 
                className="h-1 bg-primary rounded-full transition-all duration-300"
                style={{ width: currentPhase === 'completed' ? '100%' : '0%' }}
              />
            </div>
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                currentPhase === 'completed' ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              }`}>
                3
              </div>
              <span className={`text-sm font-medium ${
                currentPhase === 'completed' ? 'text-primary' : 'text-muted-foreground'
              }`}>
                Evaluation
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {currentPhase === 'encounter' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Patient Interaction Panel */}
          <div className="lg:col-span-2 space-y-6">
            <VoiceInterface
              caseId={id!}
              patientName={caseData.patientData.name}
              patientImage="https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&h=675"
              onTranscriptUpdate={handleTranscriptUpdate}
            />
          </div>

          {/* Clinical Actions Panel */}
          <div className="space-y-6">
            {/* Vital Signs */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-red-500" />
                  Vital Signs
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-muted/10 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground mb-1">BP</p>
                    <p className="text-lg font-semibold text-foreground" data-testid="vital-bp">
                      {vitals.bp || '--/--'}
                    </p>
                  </div>
                  <div className="bg-muted/10 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground mb-1">HR</p>
                    <p className="text-lg font-semibold text-foreground" data-testid="vital-hr">
                      {vitals.hr || '--'}
                    </p>
                  </div>
                  <div className="bg-muted/10 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground mb-1">RR</p>
                    <p className="text-lg font-semibold text-foreground" data-testid="vital-rr">
                      {vitals.rr || '--'}
                    </p>
                  </div>
                  <div className="bg-muted/10 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground mb-1">Temp</p>
                    <p className="text-lg font-semibold text-foreground" data-testid="vital-temp">
                      {vitals.temp || '--'}
                    </p>
                  </div>
                  <div className="bg-muted/10 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground mb-1">SpO2</p>
                    <p className="text-lg font-semibold text-foreground" data-testid="vital-spo2">
                      {vitals.spo2 || '--'}
                    </p>
                  </div>
                  <div className="bg-muted/10 rounded-lg p-3">
                    <p className="text-xs text-muted-foreground mb-1">Pain</p>
                    <p className="text-lg font-semibold text-red-500" data-testid="vital-pain">
                      {vitals.pain || '--'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Physical Exam */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Stethoscope className="h-5 w-5 text-primary" />
                  Physical Exam
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {[
                    { system: 'cardiac', label: 'Cardiac Exam', icon: Heart },
                    { system: 'pulmonary', label: 'Pulmonary Exam', icon: Activity },
                    { system: 'abdominal', label: 'Abdominal Exam', icon: User },
                    { system: 'extremities', label: 'Extremities', icon: User }
                  ].map(({ system, label, icon: Icon }) => (
                    <Button
                      key={system}
                      variant="outline"
                      className="w-full justify-between"
                      onClick={() => handlePhysicalExam(system)}
                      disabled={completedExams.some(exam => exam.system === system)}
                      data-testid={`button-exam-${system}`}
                    >
                      <span className="flex items-center gap-2">
                        <Icon className="h-4 w-4" />
                        {label}
                      </span>
                      {completedExams.some(exam => exam.system === system) ? (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      ) : (
                        <ChevronRight className="h-4 w-4" />
                      )}
                    </Button>
                  ))}
                </div>
                
                {/* Completed Exams */}
                {completedExams.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-border">
                    <p className="text-xs font-medium text-muted-foreground mb-2">Completed</p>
                    {completedExams.map((exam, index) => (
                      <div key={index} className="text-xs text-green-600 mb-1">
                        <CheckCircle className="inline h-3 w-3 mr-1" />
                        {exam.system}: {exam.findings}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Diagnostic Orders */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TestTubeDiagonal className="h-5 w-5 text-yellow-500" />
                  Order Tests
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 mb-4">
                  <Button
                    variant="outline"
                    className="w-full justify-between"
                    onClick={() => handleOrderTest('lab', 'CBC')}
                    data-testid="button-order-cbc"
                  >
                    <span className="flex items-center gap-2">
                      <TestTubeDiagonal className="h-4 w-4 text-red-500" />
                      Laboratory Tests
                    </span>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-between"
                    onClick={() => handleOrderTest('imaging', 'Chest X-ray')}
                    data-testid="button-order-imaging"
                  >
                    <span className="flex items-center gap-2">
                      <Radiation className="h-4 w-4 text-blue-500" />
                      Imaging Studies
                    </span>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-between"
                    onClick={() => handleOrderTest('ecg', 'ECG')}
                    data-testid="button-order-ecg"
                  >
                    <span className="flex items-center gap-2">
                      <Activity className="h-4 w-4 text-red-500" />
                      ECG
                    </span>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>

                {/* Pending/Completed Results */}
                {orderedTests.length > 0 && (
                  <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-lg p-3">
                    <p className="text-xs font-medium text-yellow-700 dark:text-yellow-300 mb-2 flex items-center gap-2">
                      <Clock className="h-3 w-3" />
                      Test Results ({orderedTests.length})
                    </p>
                    <div className="space-y-1 text-xs">
                      {orderedTests.map((test, index) => (
                        <div key={index} className="flex justify-between items-center">
                          <span className="text-muted-foreground">• {test.name}</span>
                          {test.completed ? (
                            <Badge variant="secondary" className="text-xs">
                              Available
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs">
                              Processing
                            </Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardContent className="p-6">
                <Button 
                  className="w-full mb-3"
                  onClick={handleProceedToDocumentation}
                  disabled={currentPhase !== 'encounter'}
                  data-testid="button-proceed-documentation"
                >
                  <FileText className="h-4 w-4 mr-2" />
                  Proceed to Documentation
                </Button>
                <Button 
                  variant="outline"
                  className="w-full"
                  onClick={handleSaveProgress}
                  data-testid="button-save-progress"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Progress
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {currentPhase === 'documentation' && (
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Patient Note Documentation</CardTitle>
              <p className="text-sm text-muted-foreground">
                Complete your patient note with all relevant findings and assessment.
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  History of Present Illness (HPI)
                </label>
                <textarea
                  className="w-full min-h-24 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring bg-background text-foreground resize-vertical"
                  placeholder="Describe the patient's chief complaint and history..."
                  value={patientNote.hpi}
                  onChange={(e) => setPatientNote(prev => ({ ...prev, hpi: e.target.value }))}
                  data-testid="textarea-hpi"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Review of Systems (ROS)
                </label>
                <textarea
                  className="w-full min-h-20 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring bg-background text-foreground resize-vertical"
                  placeholder="Systematic review of symptoms..."
                  value={patientNote.ros}
                  onChange={(e) => setPatientNote(prev => ({ ...prev, ros: e.target.value }))}
                  data-testid="textarea-ros"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Physical Examination
                </label>
                <textarea
                  className="w-full min-h-24 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring bg-background text-foreground resize-vertical"
                  placeholder="Document your physical examination findings..."
                  value={patientNote.physicalExam}
                  onChange={(e) => setPatientNote(prev => ({ ...prev, physicalExam: e.target.value }))}
                  data-testid="textarea-physical-exam"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Assessment & Differential Diagnosis
                </label>
                <textarea
                  className="w-full min-h-32 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring bg-background text-foreground resize-vertical"
                  placeholder="List your differential diagnoses with justification..."
                  value={patientNote.assessment}
                  onChange={(e) => setPatientNote(prev => ({ ...prev, assessment: e.target.value }))}
                  data-testid="textarea-assessment"
                />
              </div>

              <div>
                <label className="text-sm font-medium text-foreground mb-2 block">
                  Plan
                </label>
                <textarea
                  className="w-full min-h-24 px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-ring bg-background text-foreground resize-vertical"
                  placeholder="Outline your diagnostic and treatment plan..."
                  value={patientNote.plan}
                  onChange={(e) => setPatientNote(prev => ({ ...prev, plan: e.target.value }))}
                  data-testid="textarea-plan"
                />
              </div>

              <div className="flex gap-4 pt-4">
                <Button 
                  onClick={handleSaveProgress}
                  variant="outline"
                  className="flex-1"
                  data-testid="button-save-documentation"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Progress
                </Button>
                <Button 
                  onClick={async () => {
                    if (encounterId) {
                      try {
                        // First save the final patient note
                        await updateEncounterMutation.mutateAsync({
                          patientNote,
                          documentationEndTime: new Date()
                        });
                        // Then complete the encounter
                        completeEncounterMutation.mutate();
                      } catch (error) {
                        toast({
                          title: "Error",
                          description: "Failed to save documentation. Please try again.",
                          variant: "destructive"
                        });
                      }
                    }
                  }}
                  className="flex-1"
                  disabled={completeEncounterMutation.isPending || updateEncounterMutation.isPending || !encounterId}
                  data-testid="button-complete-case"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Complete Case
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {currentPhase === 'completed' && (
        <div className="text-center py-16">
          <CheckCircle className="h-24 w-24 text-green-500 mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-foreground mb-4">Case Completed!</h2>
          <p className="text-lg text-muted-foreground mb-6">
            Your evaluation is being processed. You will be redirected to the results page shortly.
          </p>
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
        </div>
      )}
    </div>
  );
}
