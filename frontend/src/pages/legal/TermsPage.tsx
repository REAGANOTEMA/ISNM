import { LegalPage } from './LegalPage';
import { termsDoc } from './legalContent';

export default function TermsPage() {
  return <LegalPage doc={termsDoc} />;
}
