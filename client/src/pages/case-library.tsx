import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CaseCard } from "@/components/case-card";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import { useLocation } from "wouter";
import { type CaseData } from "@/types/case";

export default function CaseLibrary() {
  const [, navigate] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [yearFilter, setYearFilter] = useState("");
  const [clerkshipFilter, setClerkshipFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const { data: cases, isLoading } = useQuery({
    queryKey: ['/api/cases', { category: categoryFilter, yearLevel: yearFilter, clerkship: clerkshipFilter }],
  });

  const filteredCases = (cases || []).filter((case_: CaseData) => {
    const matchesSearch = !searchTerm || 
      case_.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      case_.chiefComplaint.toLowerCase().includes(searchTerm.toLowerCase());
    
    // For demo purposes, assign some random statuses and scores
    const mockStatus = ['not_started', 'in_progress', 'completed'][Math.floor(Math.random() * 3)];
    const matchesStatus = statusFilter === 'all' || mockStatus === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  const handleStartCase = (caseId: string) => {
    navigate(`/case/${caseId}`);
  };

  const handleContinueCase = (caseId: string) => {
    navigate(`/case/${caseId}`);
  };

  const handleReviewCase = (caseId: string) => {
    navigate(`/results/${caseId}`);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card className="animate-pulse">
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="h-10 bg-muted rounded" />
              ))}
            </div>
          </CardContent>
        </Card>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <Card key={i} className="animate-pulse">
              <div className="h-32 bg-muted" />
              <CardContent className="p-4">
                <div className="space-y-2">
                  <div className="h-4 bg-muted rounded" />
                  <div className="h-4 bg-muted rounded w-2/3" />
                  <div className="h-8 bg-muted rounded" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Search and Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
            <div>
              <Label htmlFor="search" className="text-sm font-medium text-foreground mb-2">
                Search Cases
              </Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  id="search"
                  type="text"
                  placeholder="Search by title, diagnosis..."
                  className="pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  data-testid="input-search-cases"
                />
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium text-foreground mb-2">Complaint Type</Label>
              <Select value={categoryFilter || "all"} onValueChange={(value) => setCategoryFilter(value === "all" ? "" : value)}>
                <SelectTrigger data-testid="select-complaint-type">
                  <SelectValue placeholder="All Complaints" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Complaints</SelectItem>
                  <SelectItem value="chest_pain">Chest Pain</SelectItem>
                  <SelectItem value="abdominal_pain">Abdominal Pain</SelectItem>
                  <SelectItem value="cough">Cough</SelectItem>
                  <SelectItem value="dyspnea">Dyspnea</SelectItem>
                  <SelectItem value="headache">Headache</SelectItem>
                  <SelectItem value="dizziness">Dizziness</SelectItem>
                  <SelectItem value="fatigue">Fatigue</SelectItem>
                  <SelectItem value="fever">Fever</SelectItem>
                  <SelectItem value="back_pain">Back Pain</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm font-medium text-foreground mb-2">Year Level</Label>
              <Select value={yearFilter || "all"} onValueChange={(value) => setYearFilter(value === "all" ? "" : value)}>
                <SelectTrigger data-testid="select-year-level">
                  <SelectValue placeholder="All Years" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Years</SelectItem>
                  <SelectItem value="Y1">Year 1</SelectItem>
                  <SelectItem value="Y2">Year 2</SelectItem>
                  <SelectItem value="Y3">Year 3</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-sm font-medium text-foreground mb-2">Clerkship</Label>
              <Select value={clerkshipFilter || "all"} onValueChange={(value) => setClerkshipFilter(value === "all" ? "" : value)}>
                <SelectTrigger data-testid="select-clerkship">
                  <SelectValue placeholder="All Clerkships" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Clerkships</SelectItem>
                  <SelectItem value="internal_medicine">Internal Medicine</SelectItem>
                  <SelectItem value="pediatrics">Pediatrics</SelectItem>
                  <SelectItem value="psychiatry">Psychiatry</SelectItem>
                  <SelectItem value="surgery">Surgery</SelectItem>
                  <SelectItem value="obgyn">OB/GYN</SelectItem>
                  <SelectItem value="family_medicine">Family Medicine</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Status Filter Buttons */}
          <div className="flex flex-wrap gap-2">
            <Badge 
              variant={statusFilter === 'all' ? 'default' : 'secondary'}
              className="cursor-pointer"
              onClick={() => setStatusFilter('all')}
              data-testid="badge-filter-all"
            >
              All Cases ({filteredCases.length})
            </Badge>
            <Badge 
              variant={statusFilter === 'not_started' ? 'default' : 'secondary'}
              className="cursor-pointer" 
              onClick={() => setStatusFilter('not_started')}
              data-testid="badge-filter-not-started"
            >
              Not Started (23)
            </Badge>
            <Badge 
              variant={statusFilter === 'in_progress' ? 'default' : 'secondary'}
              className="cursor-pointer"
              onClick={() => setStatusFilter('in_progress')}
              data-testid="badge-filter-in-progress"
            >
              In Progress (3)
            </Badge>
            <Badge 
              variant={statusFilter === 'completed' ? 'default' : 'secondary'}
              className="cursor-pointer"
              onClick={() => setStatusFilter('completed')}
              data-testid="badge-filter-completed"
            >
              Completed (21)
            </Badge>
            <Badge 
              variant={statusFilter === 'high_priority' ? 'default' : 'secondary'}
              className="cursor-pointer"
              onClick={() => setStatusFilter('high_priority')}
              data-testid="badge-filter-high-priority"
            >
              High Priority (8)
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Cases Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="cases-grid">
        {filteredCases.map((case_: CaseData) => {
          // Mock status and score for demo
          const mockStatuses = ['not_started', 'in_progress', 'completed'] as const;
          const mockStatus = mockStatuses[Math.floor(Math.random() * mockStatuses.length)];
          const mockScore = mockStatus === 'completed' ? Math.floor(Math.random() * 30) + 70 : undefined;
          const mockAttempts = Math.floor(Math.random() * 1000) + 100;

          return (
            <CaseCard
              key={case_.id}
              case={case_}
              status={mockStatus}
              score={mockScore}
              attempts={mockAttempts}
              onStart={() => handleStartCase(case_.id)}
              onContinue={() => handleContinueCase(case_.id)}
              onReview={() => handleReviewCase(case_.id)}
            />
          );
        })}
      </div>

      {filteredCases.length === 0 && !isLoading && (
        <Card>
          <CardContent className="p-8 text-center">
            <p className="text-muted-foreground mb-4">No cases found matching your criteria.</p>
            <Button 
              variant="outline" 
              onClick={() => {
                setSearchTerm("");
                setCategoryFilter("");
                setYearFilter("");
                setClerkshipFilter("");
                setStatusFilter("all");
              }}
              data-testid="button-clear-filters"
            >
              Clear Filters
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Pagination */}
      {filteredCases.length > 0 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground" data-testid="text-pagination-info">
            Showing 1-{Math.min(6, filteredCases.length)} of {filteredCases.length} cases
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled
              data-testid="button-pagination-prev"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="default"
              size="sm"
              data-testid="button-pagination-current"
            >
              1
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={filteredCases.length <= 6}
              data-testid="button-pagination-next"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
