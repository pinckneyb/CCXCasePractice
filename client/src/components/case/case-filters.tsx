import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search } from "lucide-react";
import type { CaseFilters } from "@/types/case";

interface CaseFiltersProps {
  filters: CaseFilters;
  onFiltersChange: (filters: CaseFilters) => void;
  totalCases: number;
}

export function CaseFilters({ filters, onFiltersChange, totalCases }: CaseFiltersProps) {
  const filterCounts = {
    all: totalCases,
    notStarted: 23,
    inProgress: 3,
    completed: 21,
    highPriority: 8
  };

  return (
    <Card className="mb-6">
      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div>
            <Label className="text-sm font-medium text-foreground mb-2">Search Cases</Label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                type="text"
                placeholder="Search by title, diagnosis..."
                className="pl-10"
                value={filters.search || ""}
                onChange={(e) => onFiltersChange({ ...filters, search: e.target.value })}
                data-testid="input-search-cases"
              />
            </div>
          </div>
          
          <div>
            <Label className="text-sm font-medium text-foreground mb-2">Complaint Type</Label>
            <Select 
              value={filters.complaint || ""} 
              onValueChange={(value) => onFiltersChange({ ...filters, complaint: value || undefined })}
            >
              <SelectTrigger data-testid="select-complaint">
                <SelectValue placeholder="All Complaints" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Complaints</SelectItem>
                <SelectItem value="Chest Pain">Chest Pain</SelectItem>
                <SelectItem value="Abdominal Pain">Abdominal Pain</SelectItem>
                <SelectItem value="Cough">Cough</SelectItem>
                <SelectItem value="Dyspnea">Dyspnea</SelectItem>
                <SelectItem value="Headache">Headache</SelectItem>
                <SelectItem value="Dizziness">Dizziness</SelectItem>
                <SelectItem value="Fatigue">Fatigue</SelectItem>
                <SelectItem value="Fever">Fever</SelectItem>
                <SelectItem value="Back Pain">Back Pain</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-sm font-medium text-foreground mb-2">Year Level</Label>
            <Select 
              value={filters.yearLevel || ""} 
              onValueChange={(value) => onFiltersChange({ ...filters, yearLevel: value || undefined })}
            >
              <SelectTrigger data-testid="select-year-level">
                <SelectValue placeholder="All Years" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Years</SelectItem>
                <SelectItem value="Y1">Year 1</SelectItem>
                <SelectItem value="Y2">Year 2</SelectItem>
                <SelectItem value="Y3">Year 3</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-sm font-medium text-foreground mb-2">Clerkship</Label>
            <Select 
              value={filters.clerkship || ""} 
              onValueChange={(value) => onFiltersChange({ ...filters, clerkship: value || undefined })}
            >
              <SelectTrigger data-testid="select-clerkship">
                <SelectValue placeholder="All Clerkships" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Clerkships</SelectItem>
                <SelectItem value="Internal Medicine">Internal Medicine</SelectItem>
                <SelectItem value="Pediatrics">Pediatrics</SelectItem>
                <SelectItem value="Psychiatry">Psychiatry</SelectItem>
                <SelectItem value="Surgery">Surgery</SelectItem>
                <SelectItem value="OB/GYN">OB/GYN</SelectItem>
                <SelectItem value="Family Medicine">Family Medicine</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Badge variant="default" data-testid="filter-all-cases">
            All Cases ({filterCounts.all})
          </Badge>
          <Badge variant="outline" data-testid="filter-not-started">
            Not Started ({filterCounts.notStarted})
          </Badge>
          <Badge variant="outline" data-testid="filter-in-progress">
            In Progress ({filterCounts.inProgress})
          </Badge>
          <Badge variant="outline" data-testid="filter-completed">
            Completed ({filterCounts.completed})
          </Badge>
          <Badge variant="outline" data-testid="filter-high-priority">
            High Priority ({filterCounts.highPriority})
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}
