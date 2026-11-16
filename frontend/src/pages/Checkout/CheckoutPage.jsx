import { useSearchParams } from 'react-router-dom';
import PaymentReturn from '../../components/checkout/PaymentReturn';
import PageLayout from '../../components/layout/PageLayout';
import SEO from '../../components/common/SEO';
import { seoPages } from '../../data/seoData';
import CheckoutEmptyState from '../../components/checkout/CheckoutEmptyState';
import CheckoutLayout from '../../components/checkout/CheckoutLayout';
import { getQuoteSession, isCheckoutReady } from '../../lib/quoteSession';

export default function CheckoutPage() {
  const session = getQuoteSession();
  const [params] = useSearchParams();
  const reference = params.get('reference') || params.get('trxref');

  return (
    <PageLayout>
      <SEO {...seoPages.checkout} />
      {reference ? (
        <PaymentReturn reference={reference} />
      ) : isCheckoutReady(session) ? (
        <CheckoutLayout session={session} />
      ) : (
        <CheckoutEmptyState />
      )}
    </PageLayout>
  );
}
