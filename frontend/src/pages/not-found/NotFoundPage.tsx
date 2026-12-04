import { Link } from 'react-router-dom';
import { ArrowRight, Home } from 'lucide-react';
import { Container } from '@/components/common/Container';
import { Button } from '@/components/common/Button';
import { phpUrl } from '@/utils/media';

export default function NotFoundPage() {
  return (
    <section className="not-found">
      <Container className="not-found__inner">
        <p className="eyebrow">Error 404</p>
        <h1>Page not found</h1>
        <p>
          The page you requested does not exist or may have moved. You can return to the homepage or
          continue to the main ISNM website.
        </p>
        <div className="not-found__actions">
          <Link to="/" className="btn btn--gold btn--md">
            <span className="btn__icon" aria-hidden="true"><Home size={16} /></span>
            <span>Back to homepage</span>
          </Link>
          <Button href={phpUrl('index.php')} variant="outline" icon={<ArrowRight size={16} />}>
            Main website
          </Button>
        </div>
      </Container>
    </section>
  );
}
