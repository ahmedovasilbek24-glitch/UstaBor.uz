const crypto = require('crypto');

// ============ CLICK ============
exports.createClickInvoice = async ({ amount, orderId, description }) => {
  const merchantId = process.env.CLICK_MERCHANT_ID;
  const serviceId = process.env.CLICK_SERVICE_ID;
  if (!merchantId) return { url: null, error: 'Click sozlanmagan' };

  const returnUrl = `${process.env.CLIENT_URL}/payment/success`;
  const url = `https://my.click.uz/services/pay?service_id=${serviceId}&merchant_id=${merchantId}&amount=${amount}&transaction_param=${orderId}&return_url=${encodeURIComponent(returnUrl)}&description=${encodeURIComponent(description)}`;
  return { url, method: 'click' };
};

// ============ PAYME ============
exports.createPaymeInvoice = async ({ amount, orderId, description }) => {
  const merchantId = process.env.PAYME_MERCHANT_ID;
  if (!merchantId) return { url: null, error: 'Payme sozlanmagan' };

  const params = {
    m: merchantId,
    ac: { order_id: orderId },
    a: amount * 100, // tiyin
    l: 'uz',
    ct: 15,
    cr: 860,
  };
  const encoded = Buffer.from(JSON.stringify(params)).toString('base64');
  const url = `https://checkout.paycom.uz/${encoded}`;
  return { url, method: 'payme' };
};

// ============ CLICK Webhook ============
exports.verifyClickPayment = (req) => {
  const { click_trans_id, service_id, merchant_trans_id, amount, action, sign_time, sign_string } = req.body;
  const secretKey = process.env.CLICK_SECRET_KEY;
  const mySign = crypto
    .createHash('md5')
    .update(`${click_trans_id}${service_id}${secretKey}${merchant_trans_id}${amount}${action}${sign_time}`)
    .digest('hex');
  return mySign === sign_string;
};
