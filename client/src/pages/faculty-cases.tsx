import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Edit, Trash2, Save } from "lucide-react";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Case } from "@shared/schema";

const caseFormSchema = z.object({
  title: z.string().min(1, "Title is required"),
  chiefComplaint: z.string().min(1, "Chief complaint is required"),
  category: z.string().min(1, "Category is required"),
  yearLevel: z.string().min(1, "Year level is required"),
  clerkship: z.string().optional(),
  difficulty: z.string().min(1, "Difficulty is required"),
  encounterDuration: z.coerce.number().min(1, "Must be at least 1 minute"),
  documentationDuration: z.coerce.number().min(1, "Must be at least 1 minute"),
  correctDiagnosis: z.string().min(1, "Correct diagnosis is required"),
  
  // Patient Data JSON fields
  patientName: z.string().min(1, "Patient name is required"),
  patientAge: z.coerce.number().min(1).max(120),
  patientGender: z.string().min(1),
  patientDemographics: z.string(),
  patientRiskFactors: z.string(),
  patientPresentation: z.string().min(1, "Presentation is required"),
  
  // Exam Findings JSON
  examVitals: z.string(),
  examFindings: z.string(),
  
  // Lab Results JSON
  labResults: z.string(),
  
  // Differential Diagnoses (comma-separated)
  differentialDiagnoses: z.string().min(1, "At least one differential diagnosis is required"),
  
  // Critical Actions (comma-separated)
  criticalActions: z.string().min(1, "At least one critical action is required"),
  
  // Evaluation Criteria JSON
  evaluationCriteria: z.string().min(1, "Evaluation criteria is required"),
});

type CaseFormValues = z.infer<typeof caseFormSchema>;

function CaseForm({ 
  caseData, 
  onSuccess 
}: { 
  caseData?: Case; 
  onSuccess: () => void 
}) {
  const { toast } = useToast();
  const isEditing = !!caseData;

  const form = useForm<CaseFormValues>({
    resolver: zodResolver(caseFormSchema),
    defaultValues: caseData ? {
      title: caseData.title,
      chiefComplaint: caseData.chiefComplaint,
      category: caseData.category,
      yearLevel: caseData.yearLevel,
      clerkship: caseData.clerkship || "",
      difficulty: caseData.difficulty,
      encounterDuration: caseData.encounterDuration,
      documentationDuration: caseData.documentationDuration,
      correctDiagnosis: caseData.correctDiagnosis,
      patientName: (caseData.patientData as any)?.name || "",
      patientAge: (caseData.patientData as any)?.age || 50,
      patientGender: (caseData.patientData as any)?.gender || "",
      patientDemographics: (caseData.patientData as any)?.demographics || "",
      patientRiskFactors: (caseData.patientData as any)?.riskFactors?.join(", ") || "",
      patientPresentation: (caseData.patientData as any)?.presentation || "",
      examVitals: JSON.stringify((caseData.examFindings as any)?.vitals || {}, null, 2),
      examFindings: JSON.stringify(
        Object.fromEntries(
          Object.entries(caseData.examFindings || {}).filter(([key]) => key !== 'vitals')
        ),
        null,
        2
      ),
      labResults: JSON.stringify(caseData.labResults || {}, null, 2),
      differentialDiagnoses: Array.isArray(caseData.differentialDiagnoses) 
        ? (caseData.differentialDiagnoses as string[]).join(", ")
        : "",
      criticalActions: Array.isArray(caseData.criticalActions)
        ? (caseData.criticalActions as string[]).join(", ")
        : "",
      evaluationCriteria: JSON.stringify(caseData.evaluationCriteria || {}, null, 2),
    } : {
      title: "",
      chiefComplaint: "",
      category: "",
      yearLevel: "Y3",
      clerkship: "",
      difficulty: "medium",
      encounterDuration: 20,
      documentationDuration: 30,
      correctDiagnosis: "",
      patientName: "",
      patientAge: 50,
      patientGender: "",
      patientDemographics: "",
      patientRiskFactors: "",
      patientPresentation: "",
      examVitals: JSON.stringify({ bp: "", hr: "", rr: "", temp: "", spo2: "", pain: "" }, null, 2),
      examFindings: "{}",
      labResults: "{}",
      differentialDiagnoses: "",
      criticalActions: "",
      evaluationCriteria: JSON.stringify({
        historyTaking: { weight: 0.12, keyPoints: [] },
        physicalExam: { weight: 0.10, keyPoints: [] },
        differentialDx: { weight: 0.12, keyPoints: [] },
        diagnosticJustification: { weight: 0.16, keyPoints: [] },
        testingStrategy: { weight: 0.10, keyPoints: [] },
        management: { weight: 0.12, keyPoints: [] },
        communication: { weight: 0.08, keyPoints: [] },
        timeManagement: { weight: 0.06, keyPoints: [] },
        professionalism: { weight: 0.06, keyPoints: [] },
        documentation: { weight: 0.08, keyPoints: [] }
      }, null, 2),
    }
  });

  const createMutation = useMutation({
    mutationFn: async (data: CaseFormValues) => {
      const payload = {
        title: data.title,
        chiefComplaint: data.chiefComplaint,
        category: data.category,
        yearLevel: data.yearLevel,
        clerkship: data.clerkship || null,
        difficulty: data.difficulty,
        encounterDuration: data.encounterDuration,
        documentationDuration: data.documentationDuration,
        correctDiagnosis: data.correctDiagnosis,
        patientData: {
          name: data.patientName,
          age: data.patientAge,
          gender: data.patientGender,
          demographics: data.patientDemographics,
          riskFactors: data.patientRiskFactors.split(",").map(s => s.trim()).filter(Boolean),
          presentation: data.patientPresentation,
        },
        examFindings: {
          vitals: JSON.parse(data.examVitals),
          ...JSON.parse(data.examFindings),
        },
        labResults: JSON.parse(data.labResults),
        differentialDiagnoses: data.differentialDiagnoses.split(",").map(s => s.trim()).filter(Boolean),
        criticalActions: data.criticalActions.split(",").map(s => s.trim()).filter(Boolean),
        evaluationCriteria: JSON.parse(data.evaluationCriteria),
      };

      if (isEditing) {
        return await apiRequest("PATCH", `/api/cases/${caseData.id}`, payload);
      } else {
        return await apiRequest("POST", "/api/cases", payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cases"] });
      toast({
        title: isEditing ? "Case updated" : "Case created",
        description: isEditing 
          ? "The case has been updated successfully." 
          : "New case has been created successfully.",
      });
      onSuccess();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to ${isEditing ? "update" : "create"} case: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CaseFormValues) => {
    createMutation.mutate(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="basic">Basic Info</TabsTrigger>
            <TabsTrigger value="patient">Patient Data</TabsTrigger>
            <TabsTrigger value="clinical">Clinical Findings</TabsTrigger>
            <TabsTrigger value="diagnosis">Diagnosis</TabsTrigger>
            <TabsTrigger value="evaluation">Evaluation</TabsTrigger>
          </TabsList>

          <TabsContent value="basic" className="space-y-4 mt-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Case Title</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="e.g., Chest Pain - NSTE-ACS" data-testid="input-case-title" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="chiefComplaint"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Chief Complaint</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="e.g., Chest Pain" data-testid="input-chief-complaint" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-category">
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="chest_pain">Chest Pain</SelectItem>
                        <SelectItem value="abdominal_pain">Abdominal Pain</SelectItem>
                        <SelectItem value="respiratory">Respiratory</SelectItem>
                        <SelectItem value="neurological">Neurological</SelectItem>
                        <SelectItem value="psychiatric">Psychiatric</SelectItem>
                        <SelectItem value="obstetric">Obstetric</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="yearLevel"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Year Level</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-year-level">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Y1">Year 1</SelectItem>
                        <SelectItem value="Y2">Year 2</SelectItem>
                        <SelectItem value="Y3">Year 3</SelectItem>
                        <SelectItem value="Y4">Year 4</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="clerkship"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Clerkship</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-clerkship">
                          <SelectValue placeholder="Select clerkship" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="internal_medicine">Internal Medicine</SelectItem>
                        <SelectItem value="surgery">Surgery</SelectItem>
                        <SelectItem value="pediatrics">Pediatrics</SelectItem>
                        <SelectItem value="obgyn">OB/GYN</SelectItem>
                        <SelectItem value="psychiatry">Psychiatry</SelectItem>
                        <SelectItem value="family_medicine">Family Medicine</SelectItem>
                        <SelectItem value="neurology">Neurology</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="difficulty"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Difficulty</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-difficulty">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="encounterDuration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Encounter Duration (minutes)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} data-testid="input-encounter-duration" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="documentationDuration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Documentation Duration (minutes)</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} data-testid="input-documentation-duration" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </TabsContent>

          <TabsContent value="patient" className="space-y-4 mt-4">
            <div className="grid grid-cols-3 gap-4">
              <FormField
                control={form.control}
                name="patientName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Patient Name</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="e.g., John Doe" data-testid="input-patient-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="patientAge"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Age</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} data-testid="input-patient-age" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="patientGender"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Gender</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-patient-gender">
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="patientDemographics"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Demographics</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="e.g., 55 y/o Male" data-testid="input-patient-demographics" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="patientRiskFactors"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Risk Factors (comma-separated)</FormLabel>
                  <FormControl>
                    <Input 
                      {...field} 
                      placeholder="e.g., diabetes, hypertension, smoking" 
                      data-testid="input-patient-risk-factors"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="patientPresentation"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Presentation / History</FormLabel>
                  <FormControl>
                    <Textarea 
                      {...field} 
                      rows={4} 
                      placeholder="Describe the patient's presenting complaint and relevant history..."
                      data-testid="textarea-patient-presentation"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </TabsContent>

          <TabsContent value="clinical" className="space-y-4 mt-4">
            <FormField
              control={form.control}
              name="examVitals"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Vital Signs (JSON)</FormLabel>
                  <FormControl>
                    <Textarea 
                      {...field} 
                      rows={6} 
                      placeholder='{"bp": "120/80", "hr": "72", "rr": "16", "temp": "37.0", "spo2": "98%", "pain": "0/10"}'
                      className="font-mono text-sm"
                      data-testid="textarea-exam-vitals"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="examFindings"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Physical Exam Findings (JSON)</FormLabel>
                  <FormControl>
                    <Textarea 
                      {...field} 
                      rows={8} 
                      placeholder='{"cardiac": "Regular rate and rhythm...", "pulmonary": "Clear to auscultation..."}'
                      className="font-mono text-sm"
                      data-testid="textarea-exam-findings"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="labResults"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Lab/Imaging Results (JSON)</FormLabel>
                  <FormControl>
                    <Textarea 
                      {...field} 
                      rows={8} 
                      placeholder='{"cbc": "WBC 7.2...", "cxr": "No acute findings..."}'
                      className="font-mono text-sm"
                      data-testid="textarea-lab-results"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </TabsContent>

          <TabsContent value="diagnosis" className="space-y-4 mt-4">
            <FormField
              control={form.control}
              name="correctDiagnosis"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Correct Diagnosis</FormLabel>
                  <FormControl>
                    <Input {...field} placeholder="e.g., NSTE-ACS" data-testid="input-correct-diagnosis" />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="differentialDiagnoses"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Differential Diagnoses (comma-separated)</FormLabel>
                  <FormControl>
                    <Textarea 
                      {...field} 
                      rows={3}
                      placeholder="e.g., NSTE-ACS, unstable_angina, pulmonary_embolism"
                      data-testid="textarea-differential-diagnoses"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="criticalActions"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Critical Actions (comma-separated)</FormLabel>
                  <FormControl>
                    <Textarea 
                      {...field} 
                      rows={4}
                      placeholder="e.g., Order ECG within 10 minutes, Obtain cardiac biomarkers, Assess for antiplatelet contraindications"
                      data-testid="textarea-critical-actions"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </TabsContent>

          <TabsContent value="evaluation" className="space-y-4 mt-4">
            <FormField
              control={form.control}
              name="evaluationCriteria"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Evaluation Criteria (JSON)</FormLabel>
                  <FormControl>
                    <Textarea 
                      {...field} 
                      rows={20} 
                      placeholder='Enter evaluation criteria JSON with weights and key points...'
                      className="font-mono text-sm"
                      data-testid="textarea-evaluation-criteria"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <p className="text-sm text-muted-foreground">
              Must include all 10 domains with weights and keyPoints. Diagnostic Justification should have weight 0.16.
            </p>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button 
            type="submit" 
            disabled={createMutation.isPending}
            data-testid="button-save-case"
          >
            <Save className="w-4 h-4 mr-2" />
            {createMutation.isPending ? "Saving..." : (isEditing ? "Update Case" : "Create Case")}
          </Button>
        </div>
      </form>
    </Form>
  );
}

export default function FacultyCases() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCase, setEditingCase] = useState<Case | undefined>();
  const { toast } = useToast();

  const { data: cases = [], isLoading } = useQuery<Case[]>({
    queryKey: ["/api/cases"],
  });

  const deleteMutation = useMutation({
    mutationFn: async (caseId: string) => {
      await apiRequest("DELETE", `/api/cases/${caseId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cases"] });
      toast({
        title: "Case deleted",
        description: "The case has been deleted successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: `Failed to delete case: ${error.message}`,
        variant: "destructive",
      });
    },
  });

  const handleEdit = (caseData: Case) => {
    setEditingCase(caseData);
    setIsDialogOpen(true);
  };

  const handleCreateNew = () => {
    setEditingCase(undefined);
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    setIsDialogOpen(false);
    setEditingCase(undefined);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground" data-testid="text-page-title">
            Case Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Create and edit clinical cases for student practice
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleCreateNew} data-testid="button-create-case">
              <Plus className="w-4 h-4 mr-2" />
              Create New Case
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingCase ? "Edit Case" : "Create New Case"}
              </DialogTitle>
              <DialogDescription>
                {editingCase 
                  ? "Update the case details below." 
                  : "Fill in all required fields to create a new clinical case."}
              </DialogDescription>
            </DialogHeader>
            <CaseForm caseData={editingCase} onSuccess={handleDialogClose} />
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Loading cases...</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {cases.map((caseData) => (
            <Card key={caseData.id} data-testid={`card-case-${caseData.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-xl">{caseData.title}</CardTitle>
                    <CardDescription className="mt-1">
                      {caseData.chiefComplaint} • {caseData.category} • {caseData.yearLevel} • {caseData.difficulty}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={() => handleEdit(caseData)}
                      data-testid={`button-edit-${caseData.id}`}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="outline" 
                      size="icon"
                      onClick={() => deleteMutation.mutate(caseData.id)}
                      disabled={deleteMutation.isPending}
                      data-testid={`button-delete-${caseData.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Patient</p>
                    <p className="font-medium">{(caseData.patientData as any)?.name}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Diagnosis</p>
                    <p className="font-medium">{caseData.correctDiagnosis}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Encounter Time</p>
                    <p className="font-medium">{caseData.encounterDuration} min</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Documentation Time</p>
                    <p className="font-medium">{caseData.documentationDuration} min</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}

          {cases.length === 0 && (
            <Card>
              <CardContent className="text-center py-12">
                <p className="text-muted-foreground">No cases found. Create your first case to get started.</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
