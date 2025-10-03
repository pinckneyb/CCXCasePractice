import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import CaseLibrary from "@/pages/case-library";
import ActiveCase from "@/pages/active-case";
import Results from "@/pages/results";
import FacultyCases from "@/pages/faculty-cases";
import { Stethoscope, Bell, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

function NavigationBar() {
  return (
    <nav className="bg-card border-b border-border sticky top-0 z-40 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Stethoscope className="text-primary text-2xl" />
              <span className="text-xl font-bold text-foreground">CCX Practice</span>
            </div>
            <span className="hidden sm:inline text-sm text-muted-foreground px-3 py-1 bg-muted/20 rounded-full">
              SIU School of Medicine
            </span>
          </div>
          
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="relative" data-testid="button-notifications">
              <Bell className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
                3
              </span>
            </Button>
            
            <div className="flex items-center gap-3 pl-4 border-l border-border">
              <img 
                src="https://images.unsplash.com/photo-1559839734-2b71ea197ec2?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100" 
                alt="Student avatar" 
                className="w-10 h-10 rounded-full border-2 border-primary"
                data-testid="img-user-avatar"
              />
              <div className="hidden md:block">
                <p className="text-sm font-medium text-foreground" data-testid="text-user-name">
                  Sarah Mitchell
                </p>
                <p className="text-xs text-muted-foreground" data-testid="text-user-year">
                  Year 3 Medical Student
                </p>
              </div>
              <Button variant="ghost" size="icon" data-testid="button-user-menu">
                <ChevronDown className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

function TabNavigation() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: 'fas fa-chart-line', path: '/' },
    { id: 'cases', label: 'Case Library', icon: 'fas fa-folder-open', path: '/cases' },
    { id: 'active', label: 'Active Case', icon: 'fas fa-play-circle', path: '/case/:id' },
    { id: 'results', label: 'Results & Feedback', icon: 'fas fa-clipboard-check', path: '/results/:id' }
  ];

  return (
    <div className="mb-8">
      <div className="border-b border-border">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <a
              key={tab.id}
              href={tab.path === '/case/:id' ? '#' : tab.path === '/results/:id' ? '#' : tab.path}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:border-muted'
              }`}
              onClick={(e) => {
                if (tab.path.includes(':id')) {
                  e.preventDefault();
                }
                setActiveTab(tab.id);
              }}
              data-testid={`tab-${tab.id}`}
            >
              <i className={`${tab.icon} mr-2`}></i>
              {tab.label}
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
}

function Footer() {
  return (
    <footer className="bg-card border-t border-border mt-16 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-3">About CCX Practice</h4>
            <p className="text-sm text-muted-foreground">
              An interactive clinical competency examination platform for SIU School of Medicine students.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-3">Resources</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><a href="#" className="hover:text-foreground transition-colors">Case Library</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Study Guide</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">FAQ</a></li>
              <li><a href="#" className="hover:text-foreground transition-colors">Technical Support</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-foreground mb-3">Contact</h4>
            <p className="text-sm text-muted-foreground">Office of Educational Computing</p>
            <p className="text-sm text-muted-foreground">ccx@siumed.edu</p>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-border text-center text-sm text-muted-foreground">
          <p>&copy; 2024 Southern Illinois University School of Medicine. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/cases" component={CaseLibrary} />
      <Route path="/case/:id" component={ActiveCase} />
      <Route path="/results/:id" component={Results} />
      <Route path="/faculty/cases" component={FacultyCases} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <div className="min-h-screen bg-background">
          <NavigationBar />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <TabNavigation />
            <Router />
          </div>
          <Footer />
        </div>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
