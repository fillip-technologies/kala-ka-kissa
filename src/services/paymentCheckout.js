// Only official hosted checkout scripts are loaded. The server always verifies payment.
const scripts = new Map();
function script(src) {
  if (!scripts.has(src))
    scripts.set(
      src,
      new Promise((resolve, reject) => {
        const element = document.createElement('script');
        element.src = src;
        element.onload = resolve;
        element.onerror = () => {
          scripts.delete(src);
          reject(
            new Error('Payment checkout could not load. Use Verify payment before retrying.'),
          );
        };
        document.head.append(element);
      }),
    );
  return scripts.get(src);
}
export async function openPayment(checkout, verify) {
  if (!checkout) throw new Error('Payment is still being created. Use Verify payment.');
  if (checkout.kind === 'razorpay') {
    await script('https://checkout.razorpay.com/v1/checkout.js');
    const payment = new window.Razorpay({
      ...checkout,
      name: 'Kala Ka Kissa',
      handler: verify,
      modal: { ondismiss: verify },
    });
    payment.on('payment.failed', verify);
    payment.open();
  } else if (checkout.kind === 'cashfree') {
    await script('https://sdk.cashfree.com/js/v3/cashfree.js');
    await window
      .Cashfree({ mode: checkout.environment === 'production' ? 'production' : 'sandbox' })
      .checkout({ paymentSessionId: checkout.sessionId, redirectTarget: '_modal' });
    await verify();
  } else if (checkout.kind === 'paytm') {
    if (
      !['https://securegw.paytm.in', 'https://securegw-stage.paytm.in'].includes(
        checkout.host,
      ) ||
      !/^[\w-]+$/.test(checkout.merchantId)
    )
      throw new Error('Invalid Paytm checkout');
    await script(
      checkout.host + '/merchantpgpui/checkoutjs/merchants/' + checkout.merchantId + '.js',
    );
    await window.Paytm.CheckoutJS.init({
      root: '',
      flow: 'DEFAULT',
      data: {
        orderId: checkout.orderId,
        token: checkout.token,
        tokenType: 'TXN_TOKEN',
        amount: checkout.amount,
      },
      handler: { notifyMerchant: verify, transactionStatus: verify },
    });
    window.Paytm.CheckoutJS.invoke();
  } else {
    const destination = new URL(checkout.action || checkout.url);
    const allowed = ['payu.in', 'instamojo.com', 'ccavenue.com', 'billdesk.com'];
    if (
      destination.protocol !== 'https:' ||
      !allowed.some(
        (domain) =>
          destination.hostname === domain || destination.hostname.endsWith('.' + domain),
      )
    )
      throw new Error('Invalid checkout destination');
    if (checkout.kind === 'redirect') {
      window.location.assign(destination.href);
      return;
    }
    if (checkout.kind !== 'form') throw new Error('Unsupported checkout');
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = destination.href;
    for (const [name, value] of Object.entries(checkout.fields || {})) {
      const input = document.createElement('input');
      input.type = 'hidden';
      input.name = name;
      input.value = String(value);
      form.append(input);
    }
    document.body.append(form);
    form.submit();
    form.remove();
  }
}
