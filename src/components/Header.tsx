import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/components/AuthProvider';
import { ModeToggle } from '@/components/mode-toggle';
import { HorizonLogo } from '@/components/HorizonLogo';
import {
  BarChart2,
  FileText,
  Network,
  Bot,
  BookOpen,
  User,
  Map,
} from 'lucide-react';

interface HeaderProps {
  showBackButton?: boolean;
  className?: string;
}

export const Header = ({ className = '' }: HeaderProps) => {
  const { user } = useAuth();
  const location = useLocation();

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(path + '/');

  const navLinkClass = (path: string) =>
    `flex items-center gap-1.5 text-sm font-medium transition-colors px-3 py-1.5 rounded-md whitespace-nowrap ${
      isActive(path)
        ? 'text-foreground bg-accent'
        : 'text-muted-foreground hover:text-foreground hover:bg-accent/60'
    }`;

  return (
    <header className={`horizon-site-header sticky top-0 z-50 w-full border-b border-border/50 bg-background/90 backdrop-blur-md ${className}`}>
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Logo */}
          <Link to="/" className="flex items-center shrink-0 mr-6">
            <HorizonLogo size="md" variant="dark" />
          </Link>

          {/* Nav links */}
          <nav className="flex items-center gap-0.5 overflow-x-auto">
            <Link to="/insights" className={navLinkClass('/insights')}>
              <BarChart2 className="w-3.5 h-3.5 shrink-0" />
              Insights
            </Link>

            <Link to="/ats-assessment" className={navLinkClass('/ats-assessment')}>
              <FileText className="w-3.5 h-3.5 shrink-0" />
              ATS Score
            </Link>

            <Link to="/skill-graph" className={navLinkClass('/skill-graph')}>
              <Network className="w-3.5 h-3.5 shrink-0" />
              Skill Graph
            </Link>

            {user && (
              <Link to="/agent-swarm" className={navLinkClass('/agent-swarm')}>
                <Bot className="w-3.5 h-3.5 shrink-0" />
                AI Agents
              </Link>
            )}

            {user && (
              <Link to="/resume" className={navLinkClass('/resume')}>
                <BookOpen className="w-3.5 h-3.5 shrink-0" />
                Resume
              </Link>
            )}

            {user && (
              <Link to="/profile" className={navLinkClass('/profile')}>
                <User className="w-3.5 h-3.5 shrink-0" />
                Profile
              </Link>
            )}

            <Link
              to="/roadmap"
              className={`flex items-center gap-1.5 text-sm font-medium px-3 py-1.5 rounded-md transition-colors ml-1 whitespace-nowrap ${
                isActive('/roadmap')
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-primary/10 text-primary hover:bg-primary/20'
              }`}
            >
              <Map className="w-3.5 h-3.5 shrink-0" />
              Roadmap
            </Link>
          </nav>

          <div className="flex items-center gap-2 ml-4 shrink-0">
            <ModeToggle />
          </div>
        </div>
      </div>
    </header>
  );
};
