import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Container from '../ui/Container';
import Button from '../ui/Button';
import { verifyPayment } from '../../services/paymentApi';
import { setQuoteSession } from '../../lib/quoteSession';

export default function PaymentReturn({ reference }) {
  const navigate = useNavigate();
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    setError('');
    verifyPayment(reference).then(({ order }) => {
      if (!active) return;
      if (order?.payment?.status !== 'success') throw new Error('Payment has not been confirmed yet.');
      setQuoteSession({ order, pendingPayment: null });
      navigate('/order-confirmation', { replace: true });
    }).catch((err) => {
      if (active) setError(err.message || 'Unable to verify payment. Please retry.');
    });
    return () => { active = false; };
  }, [reference, attempt, navigate]);

  return (
    <section className="page-hero">
      <Container>
        <h1>{error ? 'Payment not yet confirmed' : 'Verifying your payment…'}</h1>
        {error ? <p role="alert">{error}</p> : <p role="status">Please wait while we confirm your payment with Paystack.</p>}
        <p>Reference: <code>{reference}</code></p>
        {error ? <Button type="button" onClick={() => setAttempt((value) => value + 1)}>Check payment again</Button> : null}
        <p>If you have been debited, check payment again before making another payment.</p>
        <Link to="/checkout">Return to checkout</Link>
      </Container>
    </section>
  );
}
