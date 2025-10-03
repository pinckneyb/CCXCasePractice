import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PerformanceRadar } from "@/components/performance-radar";
import { CheckCircle, Star, Clock, Trophy, TrendingUp, AlertTriangle, Lightbulb, ArrowRight } from "lucide-react";

export default function Dashboard() {
  const { data: userData, isLoading } = useQuery({
    queryKey: ['/api/user/user-001'],
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map(i => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-muted rounded mb-2" />
                <div className="h-8 bg-muted rounded mb-1" />
                <div className="h-3 bg-muted rounded" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const user = userData?.user;
  const progress = userData?.progress;

  if (!user || !progress) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">Unable to load dashboard data</p>
      </div>
    );
  }

  const recentActivity = [
    {
      title: "Chest Pain Case",
      type: "NSTE-ACS Scenario",
      score: 82,
      timeAgo: "2 hours ago"
    },
    {
      title: "Abdominal Pain", 
      type: "Appendicitis Case",
      score: 76,
      timeAgo: "1 day ago"
    },
    {
      title: "Cough & Dyspnea",
      type: "Pneumonia Scenario", 
      score: 88,
      timeAgo: "2 days ago"
    },
    {
      title: "Headache",
      type: "Migraine Case",
      score: 72,
      timeAgo: "3 days ago"
    }
  ];

  const recommendations = [
    {
      priority: 'high' as const,
      icon: AlertTriangle,
      iconBg: 'bg-red-500/10',
      iconColor: 'text-red-500',
      title: 'Diagnostic Justification Practice',
      description: 'Your DxJ scores are below target. Focus on articulating key discriminatory features.',
      badge: 'Priority',
      badgeColor: 'bg-red-500/10 text-red-600',
      cases: 5
    },
    {
      priority: 'medium' as const,
      icon: TrendingUp,
      iconBg: 'bg-yellow-500/10', 
      iconColor: 'text-yellow-600',
      title: 'Complex Differential Diagnosis',
      description: 'Practice cases with multiple potential diagnoses and overlapping symptoms.',
      badge: 'Moderate',
      badgeColor: 'bg-yellow-500/10 text-yellow-600',
      cases: 8
    },
    {
      priority: 'low' as const,
      icon: Star,
      iconBg: 'bg-green-500/10',
      iconColor: 'text-green-600', 
      title: 'Communication Skills',
      description: 'Work on patient counseling and shared decision-making scenarios.',
      badge: 'Enhancement',
      badgeColor: 'bg-green-500/10 text-green-600',
      cases: 6
    }
  ];

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="hover:shadow-lg transition-shadow duration-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-muted-foreground">Cases Completed</span>
              <CheckCircle className="h-5 w-5 text-primary" />
            </div>
            <p className="text-3xl font-bold text-foreground" data-testid="stat-cases-completed">
              {progress.totalCasesCompleted}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              <span className="text-green-500">+3</span> this week
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow duration-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-muted-foreground">Average Score</span>
              <Star className="h-5 w-5 text-yellow-500" />
            </div>
            <p className="text-3xl font-bold text-foreground" data-testid="stat-average-score">
              {progress.averageScore}<span className="text-lg">%</span>
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              <span className="text-green-500">+2.3%</span> improvement
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow duration-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-muted-foreground">Practice Hours</span>
              <Clock className="h-5 w-5 text-blue-500" />
            </div>
            <p className="text-3xl font-bold text-foreground" data-testid="stat-practice-hours">
              {(progress.totalPracticeHours / 60).toFixed(1)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Last 30 days
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow duration-200">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-muted-foreground">SCCX Ready</span>
              <Trophy className="h-5 w-5 text-yellow-500" />
            </div>
            <p className="text-3xl font-bold text-foreground" data-testid="stat-readiness">
              82<span className="text-lg">%</span>
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              <span className="text-green-500">On track</span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Performance Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Radar Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Performance by Domain
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <PerformanceRadar 
                scores={progress.domainAverages}
                classAverage={{
                  historyTaking: 75,
                  physicalExam: 78,
                  differentialDx: 80,
                  diagnosticJustification: 76,
                  testingStrategy: 74,
                  management: 85,
                  communication: 80,
                  timeManagement: 75,
                  professionalism: 90,
                  documentation: 79
                }}
              />
            </div>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-500" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentActivity.map((activity, index) => (
                <div key={index} className="flex gap-3 pb-4 border-b border-border last:border-0">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <CheckCircle className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate" data-testid={`activity-title-${index}`}>
                      {activity.title}
                    </p>
                    <p className="text-xs text-muted-foreground">{activity.type}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs font-medium text-green-500" data-testid={`activity-score-${index}`}>
                        {activity.score}%
                      </span>
                      <span className="text-xs text-muted-foreground">{activity.timeAgo}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <Button variant="ghost" className="w-full mt-4 text-sm text-primary hover:text-primary/80" data-testid="button-view-all-activity">
              View All Activity <ArrowRight className="ml-1 h-3 w-3" />
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Progress Tracking */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Domain Performance Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Domain Performance Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(progress.domainAverages).map(([domain, score]) => {
                const readableDomain = domain
                  .replace(/([A-Z])/g, ' $1')
                  .replace(/^./, str => str.toUpperCase())
                  .replace('Dx', 'Diagnosis')
                  .trim();
                
                const classAvg = 75;
                const isAbove = score > classAvg;
                const difference = Math.abs(score - classAvg);
                
                let statusText = `On par with class average (${classAvg}%)`;
                let statusColor = 'text-muted-foreground';
                
                if (isAbove && difference >= 5) {
                  statusText = `Above class average (${classAvg}%)`;
                  statusColor = 'text-green-500';
                } else if (!isAbove && difference >= 8) {
                  statusText = `Priority improvement area`;
                  statusColor = 'text-red-500';
                } else if (!isAbove && difference >= 5) {
                  statusText = `Focus area - ${difference}% below average`;
                  statusColor = 'text-orange-500';
                }

                return (
                  <div key={domain}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-foreground" data-testid={`domain-name-${domain}`}>
                        {readableDomain}
                      </span>
                      <span className="text-sm font-semibold text-primary" data-testid={`domain-score-${domain}`}>
                        {score}%
                      </span>
                    </div>
                    <div className="w-full bg-muted/30 rounded-full h-2 mb-1">
                      <div 
                        className="bg-primary h-2 rounded-full transition-all duration-500"
                        style={{ width: `${score}%` }}
                      />
                    </div>
                    <p className={`text-xs ${statusColor} mt-1`}>
                      {statusText}
                    </p>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Recommended Practice */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-yellow-500" />
              Recommended Practice
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-6">
              Based on your performance, we recommend focusing on these areas:
            </p>
            
            <div className="space-y-4">
              {recommendations.map((rec, index) => (
                <div 
                  key={index}
                  className="bg-muted/10 rounded-lg p-4 border border-border hover:shadow-md transition-shadow cursor-pointer"
                  data-testid={`recommendation-${index}`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`flex-shrink-0 w-10 h-10 rounded-lg ${rec.iconBg} flex items-center justify-center`}>
                      <rec.icon className={`h-4 w-4 ${rec.iconColor}`} />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-semibold text-foreground mb-1">
                        {rec.title}
                      </h4>
                      <p className="text-xs text-muted-foreground mb-2">
                        {rec.description}
                      </p>
                      <div className="flex items-center gap-2">
                        <span className={`text-xs px-2 py-1 rounded-full ${rec.badgeColor}`}>
                          {rec.badge}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {rec.cases} recommended cases
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <Button className="w-full mt-6" data-testid="button-start-recommended-practice">
              Start Recommended Practice
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
