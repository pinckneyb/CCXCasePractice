import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TestTubeDiagonal, FlaskConical, Image, Heart, ChevronRight, Clock } from "lucide-react";

interface DiagnosticOrdersProps {
  orders: Record<string, any>;
  onOrderPlaced: (orderType: string, tests: string[]) => void;
}

export function DiagnosticOrders({ orders, onOrderPlaced }: DiagnosticOrdersProps) {
  const [pendingResults, setPendingResults] = useState<string[]>([]);

  const orderCategories = [
    { 
      id: "laboratory", 
      name: "Laboratory Tests", 
      icon: FlaskConical, 
      color: "text-destructive",
      tests: ["CBC with differential", "Basic metabolic panel", "Troponin I", "PT/PTT", "D-dimer"]
    },
    { 
      id: "imaging", 
      name: "Imaging Studies", 
      icon: Image, 
      color: "text-primary",
      tests: ["Chest X-ray", "CT chest", "Echocardiogram", "CT angiography"]
    },
    { 
      id: "cardiac", 
      name: "ECG", 
      icon: Heart, 
      color: "text-destructive",
      tests: ["12-lead ECG", "Rhythm strip"]
    }
  ];

  const handleOrderClick = (category: typeof orderCategories[0]) => {
    // Simulate ordering common tests for the category
    const commonTests = category.tests.slice(0, 2); // Order first 2 tests
    setPendingResults(prev => [...prev, ...commonTests]);
    onOrderPlaced(category.id, commonTests);
  };

  return (
    <Card data-testid="diagnostic-orders">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TestTubeDiagonal className="text-accent" />
          Order Tests
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 mb-4">
          {orderCategories.map((category) => (
            <Button
              key={category.id}
              variant="outline"
              className="w-full justify-between h-auto p-4"
              onClick={() => handleOrderClick(category)}
              data-testid={`button-order-${category.id}`}
            >
              <span className="flex items-center gap-2 text-sm font-medium">
                <category.icon className={category.color} size={16} />
                {category.name}
              </span>
              <ChevronRight className="text-muted-foreground" size={16} />
            </Button>
          ))}
        </div>

        {/* Pending Results */}
        {pendingResults.length > 0 && (
          <div className="bg-accent/10 border border-accent/30 rounded-lg p-3">
            <p className="text-xs font-medium text-accent mb-2 flex items-center gap-2">
              <Clock className="h-3 w-3" />
              Pending Results ({pendingResults.length})
            </p>
            <div className="space-y-1 text-xs text-muted-foreground">
              {pendingResults.map((test, index) => (
                <p key={index} data-testid={`pending-result-${index}`}>
                  • {test} - Processing...
                </p>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
