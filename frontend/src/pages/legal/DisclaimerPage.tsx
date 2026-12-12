import { LegalPage } from './LegalPage';
import { disclaimerDoc } from './legalContent';

export default function DisclaimerPage() {
  return <LegalPage doc={disclaimerDoc} />;
}
