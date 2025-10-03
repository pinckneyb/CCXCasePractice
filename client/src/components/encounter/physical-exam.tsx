import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Stethoscope, Heart, Droplets, Activity, CheckCircle, ChevronRight } from "lucide-react";

interface PhysicalExamProps {
  examFindings: Record<string, any>;
  onExamPerformed: (examType: string, findings: any) => void;
}

export function PhysicalExam({ examFindings, onExamPerformed }: PhysicalExamProps) {
  const [completedExams, setCompletedExams] = useState<string[]>([]);

  const examManeuvers = [
    { 
      id: "cardiac", 
      name: "Cardiac Exam", 
      icon: Heart, 
      color: "text-destructive",
      findings: "Regular rate and rhythm, no murmurs, no gallops"
    },
    { 
      id: "pulmonary", 
      name: "Pulmonary Exam", 
      icon: Droplets, 
      color: "text-secondary",
      findings: "Clear to auscultation bilaterally, no wheezes or rales"
    },
    { 
      id: "abdominal", 
      name: "Abdominal Exam", 
      icon: Activity, 
      color: "text-accent",
      findings: "Soft, non-tender, no organomegaly"
    },
    { 
      id: "extremities", 
      name: "Extremities", 
      icon: Activity, 
      color: "text-primary",
      findings: "No peripheral edema, pulses 2+ bilaterally"
    }
  ];

  const handleExamClick = (exam: typeof examManeuvers[0]) => {
    if (!completedExams.includes(exam.id)) {
      setCompletedExams(prev => [...prev, exam.id]);
      onExamPerformed(exam.id, { findings: exam.findings });
    }
  };

  return (
    <Card data-testid="physical-exam">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Stethoscope className="text-primary" />
          Physical Exam
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {examManeuvers.map((exam) => {
            const isCompleted = completedExams.includes(exam.id);
            
            return (
              <Button
                key={exam.id}
                variant="outline"
                className="w-full justify-between h-auto p-4"
                onClick={() => handleExamClick(exam)}
                disabled={isCompleted}
                data-testid={`button-exam-${exam.id}`}
              >
                <span className="flex items-center gap-2 text-sm font-medium">
                  <exam.icon className={`${exam.color}`} size={16} />
                  {exam.name}
                </span>
                {isCompleted ? (
                  <CheckCircle className="text-secondary" size={16} />
                ) : (
                  <ChevronRight className="text-muted-foreground" size={16} />
                )}
              </Button>
            );
          })}
        </div>
        
        {/* Completed Exams */}
        {completedExams.length > 0 && (
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-xs font-medium text-muted-foreground mb-2">Completed</p>
            <div className="space-y-2">
              {completedExams.map(examId => {
                const exam = examManeuvers.find(e => e.id === examId);
                return exam ? (
                  <div 
                    key={examId} 
                    className="flex items-start gap-2 text-xs text-secondary"
                    data-testid={`completed-exam-${examId}`}
                  >
                    <CheckCircle className="h-3 w-3 mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="font-medium">{exam.name}:</span>
                      <span className="ml-1">{exam.findings}</span>
                    </div>
                  </div>
                ) : null;
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
