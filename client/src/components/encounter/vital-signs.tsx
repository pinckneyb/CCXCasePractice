import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart } from "lucide-react";
import type { VitalSigns } from "@/types/case";

interface VitalSignsProps {
  vitals: VitalSigns;
}

export function VitalSigns({ vitals }: VitalSignsProps) {
  const vitalItems = [
    { label: "BP", value: vitals.bp, unit: "", testId: "vital-bp" },
    { label: "HR", value: vitals.hr, unit: "bpm", testId: "vital-hr" },
    { label: "RR", value: vitals.rr, unit: "/min", testId: "vital-rr" },
    { label: "Temp", value: vitals.temp, unit: "°C", testId: "vital-temp" },
    { label: "SpO2", value: vitals.spo2, unit: "%", testId: "vital-spo2" },
    { label: "Pain", value: vitals.pain, unit: "/10", testId: "vital-pain", isAlert: vitals.pain >= 7 }
  ];

  return (
    <Card data-testid="vital-signs">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="text-destructive" />
          Vital Signs
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {vitalItems.map((vital) => (
            <div 
              key={vital.label} 
              className="bg-muted/10 rounded-lg p-3"
              data-testid={vital.testId}
            >
              <p className="text-xs text-muted-foreground mb-1">{vital.label}</p>
              <p className={`text-lg font-semibold ${
                vital.isAlert ? 'text-destructive' : 'text-foreground'
              }`}>
                {vital.value}{vital.unit}
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
