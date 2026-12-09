import { Compass } from 'lucide-react';
import EmptyState from '../components/EmptyState';

export default function NotFoundPage() {
  return (
    <div className="container page-content">
      <EmptyState
        icon={Compass}
        title="Page not found"
        description="The Campus Cart page you requested does not exist."
        actionLabel="Return to Home"
        actionTo="/"
      />
    </div>
  );
}
