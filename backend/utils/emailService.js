const nodemailer = require('nodemailer');

// ─── Transporter ─────────────────────────────────────────────────────────────
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.SENDER_EMAIL,
    pass: process.env.SENDER_PASSWORD,
  },
});

// ─── Base HTML wrapper — professional black & white with bold accents ─────────
function baseTemplate(title, content) {
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <title>${title}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { background: #eeeeee; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #222; }
    .outer { padding: 36px 16px; }
    .wrapper { max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #cccccc; border-radius: 2px; }

    /* ── Header ── */
    .header {
      padding: 0;
      border-bottom: 3px solid #000;
      background: #000;
      text-align: center;
    }
    .header-brand {
      font-size: 26px; font-weight: 900; color: #ffffff;
      letter-spacing: 2px; text-transform: uppercase;
      padding: 18px 32px 6px;
    }
    .header-tagline {
      font-size: 10px; color: #999; letter-spacing: 3px;
      text-transform: uppercase; padding-bottom: 16px;
    }
    .header-title-bar {
      background: #ffffff; border-top: 3px solid #000;
      padding: 10px 32px;
      font-size: 12px; font-weight: 700; color: #000;
      text-transform: uppercase; letter-spacing: 1.5px;
    }

    /* ── Body ── */
    .body { padding: 32px 36px; font-size: 14px; line-height: 1.85; color: #333; }
    .body p { margin-bottom: 16px; }
    .body strong { color: #000; font-weight: 800; }

    /* ── Info block ── */
    .info-block {
      margin: 22px 0; padding: 18px 22px;
      border: 1px solid #cccccc;
      border-left: 5px solid #000;
      background: #f8f8f8;
      font-size: 13px; line-height: 2.1; color: #333;
    }
    .info-block .row { display: block; }
    .info-block .label { font-weight: 800; color: #000; text-transform: uppercase; font-size: 11px; letter-spacing: 0.5px; }

    /* ── Alert block ── */
    .alert-block {
      margin: 22px 0; padding: 16px 22px;
      border: 1px solid #bbbbbb;
      border-left: 5px solid #555;
      background: #f3f3f3;
      font-size: 13px; line-height: 1.75; color: #444;
      font-weight: 600;
    }

    /* ── Divider ── */
    .divider { border: none; border-top: 1px solid #e0e0e0; margin: 22px 0; }

    /* ── Order table ── */
    .order-table { width: 100%; border-collapse: collapse; margin: 22px 0; font-size: 13px; }
    .order-table thead tr { border-bottom: 3px solid #000; background: #000; }
    .order-table th { text-align: left; padding: 10px 14px; font-weight: 800; color: #ffffff; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; }
    .order-table td { padding: 10px 14px; border-bottom: 1px solid #e5e5e5; color: #333; }
    .order-table tbody tr:nth-child(even) td { background: #fafafa; }
    .order-table .total-row td { border-top: 3px solid #000; border-bottom: none; font-weight: 800; color: #000; font-size: 14px; background: #f0f0f0; }

    /* ── CTA Button ── */
    .cta-btn {
      display: inline-block; margin: 10px 0;
      padding: 13px 32px;
      background: #000; color: #fff;
      text-decoration: none; font-size: 13px;
      font-weight: 800; letter-spacing: 1px;
      text-transform: uppercase;
    }
    .cta-btn:hover { background: #222; }

    /* ── Text link ── */
    .text-link { color: #000; text-decoration: underline; font-weight: 700; }

    /* ── Footer ── */
    .footer {
      padding: 20px 36px; border-top: 2px solid #000;
      background: #000; font-size: 11px; color: #aaa;
      line-height: 1.8; text-align: center;
    }
    .footer strong { color: #fff; }
    .footer a { color: #ccc; text-decoration: underline; }
  </style>
</head>
<body>
  <div class="outer">
    <div class="wrapper">
      <div class="header">
        <div class="header-brand">K.K.NATURALS</div>
        <div class="header-tagline">100% Natural &nbsp;&bull;&nbsp; Pure &nbsp;&bull;&nbsp; Trusted</div>
        <div class="header-title-bar">${title}</div>
      </div>
      <div class="body">
        ${content}
      </div>
      <div class="footer">
        <strong>KKNaturals</strong> &mdash; 100% Natural Products<br/>
        &copy; 2026 KKNaturals. All rights reserved.<br/>
        Questions? <a href="mailto:${process.env.SENDER_EMAIL}">${process.env.SENDER_EMAIL}</a>
      </div>
    </div>
  </div>
</body>
</html>`;
}

// ─── Send helper ──────────────────────────────────────────────────────────────
async function sendEmail(to, subject, html) {
  try {
    await transporter.sendMail({
      from: `"KKNaturals" <${process.env.SENDER_EMAIL}>`,
      to,
      subject,
      html,
    });
    console.log(`✅ Email sent to ${to}: ${subject}`);
  } catch (err) {
    console.error(`❌ Email error (${subject}):`, err.message);
  }
}

// ─── 1. Welcome Email ─────────────────────────────────────────────────────────
exports.sendWelcomeEmail = async (user) => {
  const html = baseTemplate('Welcome — Account Created', `
    <p>Dear <strong>${user.name}</strong>,</p>
    <p>Thank you for registering with <strong>KKNaturals</strong>. Your account has been successfully created.</p>
    <p>Your account details are as follows:</p>
    <div class="info-block">
      <span class="row"><span class="label">Name: </span><strong>${user.name}</strong></span>
      <span class="row"><span class="label">Email: </span><strong>${user.email}</strong></span>
      <span class="row"><span class="label">Account Status: </span><strong>Active</strong></span>
    </div>
    <p>You can now explore our complete range of <strong>100% natural products</strong>, save items to your wishlist, and place orders with ease.</p>
    <p style="text-align:center;margin-top:24px;"><a class="cta-btn" href="${process.env.CLIENT_URL}">Start Shopping Now</a></p>
    <hr class="divider"/>
    <p style="font-size:12px;color:#999;">If you did not create this account, please disregard this email. No further action is required.</p>
  `);
  await sendEmail(user.email, 'KKNaturals — Welcome, Your Account Is Ready', html);
};

// ─── 2. Login Alert Email ─────────────────────────────────────────────────────
exports.sendLoginEmail = async (user) => {
  const now = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  const html = baseTemplate('Login Notification', `
    <p>Dear <strong>${user.name}</strong>,</p>
    <p>A new sign-in was detected on your <strong>KKNaturals</strong> account. If this was you, no further action is required.</p>
    <div class="info-block">
      <span class="row"><span class="label">Account: </span><strong>${user.email}</strong></span>
      <span class="row"><span class="label">Date &amp; Time: </span><strong>${now} (IST)</strong></span>
      <span class="row"><span class="label">Platform: </span><strong>KKNaturals Website</strong></span>
    </div>
    <div class="alert-block">
      <strong>Was this not you?</strong> If you did not initiate this login, please change your password immediately and contact our support team at ${process.env.SENDER_EMAIL}.
    </div>
    <p style="text-align:center;margin-top:24px;"><a class="cta-btn" href="${process.env.CLIENT_URL}/profile">Secure My Account</a></p>
  `);
  await sendEmail(user.email, 'KKNaturals — New Login Detected on Your Account', html);
};

// ─── 3. Order Confirmation Email ──────────────────────────────────────────────
exports.sendOrderConfirmationEmail = async (user, order) => {
  const { orderId, items, total, discount, address } = order;
  const now = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });

  const itemRows = items.map(i => `
    <tr>
      <td><strong>${i.name}</strong></td>
      <td style="text-align:center">${i.quantity}</td>
      <td style="text-align:right"><strong>Rs. ${(i.price * i.quantity).toLocaleString('en-IN')}</strong></td>
    </tr>
  `).join('');

  const html = baseTemplate('Order Confirmation', `
    <p>Dear <strong>${user.name}</strong>,</p>
    <p>Thank you for your order! We have successfully received your request and it is now being processed.</p>

    <div class="info-block">
      <span class="row"><span class="label">Order ID: </span><strong>#${orderId}</strong></span>
      <span class="row"><span class="label">Order Date: </span><strong>${now} (IST)</strong></span>
      <span class="row"><span class="label">Payment Method: </span><strong>Cash on Delivery (COD)</strong></span>
      <span class="row"><span class="label">Delivery Address: </span><strong>${address || 'N/A'}</strong></span>
    </div>

    <table class="order-table">
      <thead>
        <tr>
          <th>Product</th>
          <th style="text-align:center">Qty</th>
          <th style="text-align:right">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${itemRows}
        ${discount > 0 ? `<tr><td colspan="2" style="text-align:right;font-weight:700;">Discount Applied</td><td style="text-align:right;font-weight:700;">- Rs. ${parseFloat(discount).toLocaleString('en-IN')}</td></tr>` : ''}
        <tr class="total-row">
          <td colspan="2"><strong>Total Amount Payable</strong></td>
          <td style="text-align:right"><strong>Rs. ${parseFloat(total).toLocaleString('en-IN')}</strong></td>
        </tr>
      </tbody>
    </table>

    <p>Please keep <strong>Rs. ${parseFloat(total).toLocaleString('en-IN')}</strong> ready as payment upon delivery.</p>
    <p style="text-align:center;margin-top:24px;"><a class="cta-btn" href="${process.env.CLIENT_URL}/orders">Track My Order</a></p>
  `);
  await sendEmail(user.email, `KKNaturals — Order #${orderId} Confirmed`, html);
};

// ─── 4. Order Cancellation Email ──────────────────────────────────────────────
exports.sendOrderCancelEmail = async (user, order) => {
  const { orderId, total, items } = order;
  const now = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  const itemNames = items.map(i => `${i.name} (x${i.quantity})`).join(', ');

  const html = baseTemplate('Order Cancellation', `
    <p>Dear <strong>${user.name}</strong>,</p>
    <p>Your order has been successfully <strong>cancelled</strong> as requested. We are sorry to see you go.</p>

    <div class="info-block">
      <span class="row"><span class="label">Order ID: </span><strong>#${orderId}</strong></span>
      <span class="row"><span class="label">Cancelled On: </span><strong>${now} (IST)</strong></span>
      <span class="row"><span class="label">Items: </span><strong>${itemNames}</strong></span>
      <span class="row"><span class="label">Order Total: </span><strong>Rs. ${parseFloat(total).toLocaleString('en-IN')}</strong></span>
    </div>

    <div class="alert-block">
      <strong>No Payment Charged:</strong> As this was a Cash on Delivery order, no payment was collected and no refund is applicable.
    </div>

    <p>We hope to serve you again soon. Feel free to explore our full range of natural products.</p>
    <p style="text-align:center;margin-top:24px;"><a class="cta-btn" href="${process.env.CLIENT_URL}">Continue Shopping</a></p>
  `);
  await sendEmail(user.email, `KKNaturals — Order #${orderId} Has Been Cancelled`, html);
};

// ─── Status Email Router (called by admin when changing order status) ────────
exports.sendOrderStatusEmail = async (user, order) => {
  const { status } = order;
  switch (status) {
    case 'pending':        return exports.sendOrderPendingEmail(user, order);
    case 'confirmed':      return exports.sendOrderConfirmedEmail(user, order);
    case 'processing':     return exports.sendOrderProcessingEmail(user, order);
    case 'shipped':        return exports.sendOrderShippedEmail(user, order);
    case 'delivered':      return exports.sendOrderDeliveredEmail(user, order);
    case 'cancelled':      return exports.sendOrderCancelEmail(user, order);
    default: break;
  }
};

// ─── Order Status: Pending ────────────────────────────────────────────────────
exports.sendOrderPendingEmail = async (user, order) => {
  const { orderId, total, items } = order;
  const now = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  const itemNames = items.map(i => `${i.name} (x${i.quantity})`).join(', ');
  const html = baseTemplate('Order Pending', `
    <p>Dear <strong>${user.name}</strong>,</p>
    <p>Your order <strong>#${orderId}</strong> is currently in <strong>Pending</strong> status. We are reviewing your order and will update you shortly.</p>
    <div class="info-block">
      <span class="row"><span class="label">Order ID: </span><strong>#${orderId}</strong></span>
      <span class="row"><span class="label">Status: </span><strong>Pending</strong></span>
      <span class="row"><span class="label">Updated On: </span><strong>${now} (IST)</strong></span>
      <span class="row"><span class="label">Items: </span><strong>${itemNames}</strong></span>
      <span class="row"><span class="label">Order Total: </span><strong>Rs. ${parseFloat(total).toLocaleString('en-IN')}</strong></span>
    </div>
    <p>We will notify you as soon as your order is confirmed and begins processing. Thank you for your patience.</p>
    <p style="text-align:center;margin-top:24px;"><a class="cta-btn" href="${process.env.CLIENT_URL}/orders">View My Orders</a></p>
  `);
  await sendEmail(user.email, `KKNaturals — Order #${orderId} is Pending`, html);
};

// ─── Order Status: Confirmed ──────────────────────────────────────────────────
exports.sendOrderConfirmedEmail = async (user, order) => {
  const { orderId, total, items } = order;
  const now = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  const itemNames = items.map(i => `${i.name} (x${i.quantity})`).join(', ');
  const html = baseTemplate('Order Confirmed', `
    <p>Dear <strong>${user.name}</strong>,</p>
    <p>Great news! Your order <strong>#${orderId}</strong> has been <strong>confirmed</strong> and is now being prepared.</p>
    <div class="info-block">
      <span class="row"><span class="label">Order ID: </span><strong>#${orderId}</strong></span>
      <span class="row"><span class="label">Status: </span><strong>Confirmed</strong></span>
      <span class="row"><span class="label">Confirmed On: </span><strong>${now} (IST)</strong></span>
      <span class="row"><span class="label">Items: </span><strong>${itemNames}</strong></span>
      <span class="row"><span class="label">Order Total: </span><strong>Rs. ${parseFloat(total).toLocaleString('en-IN')}</strong></span>
    </div>
    <p>Your order is confirmed and our team will begin processing it shortly. You will receive another update when it is dispatched.</p>
    <p style="text-align:center;margin-top:24px;"><a class="cta-btn" href="${process.env.CLIENT_URL}/orders">View My Orders</a></p>
  `);
  await sendEmail(user.email, `KKNaturals — Order #${orderId} Confirmed`, html);
};

// ─── Order Status: Processing ─────────────────────────────────────────────────
exports.sendOrderProcessingEmail = async (user, order) => {
  const { orderId, total, items } = order;
  const now = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  const itemNames = items.map(i => `${i.name} (x${i.quantity})`).join(', ');
  const html = baseTemplate('Order Being Processed', `
    <p>Dear <strong>${user.name}</strong>,</p>
    <p>Your order <strong>#${orderId}</strong> is now being <strong>processed</strong>. Our team is carefully preparing your items for dispatch.</p>
    <div class="info-block">
      <span class="row"><span class="label">Order ID: </span><strong>#${orderId}</strong></span>
      <span class="row"><span class="label">Status: </span><strong>Processing</strong></span>
      <span class="row"><span class="label">Updated On: </span><strong>${now} (IST)</strong></span>
      <span class="row"><span class="label">Items: </span><strong>${itemNames}</strong></span>
      <span class="row"><span class="label">Order Total: </span><strong>Rs. ${parseFloat(total).toLocaleString('en-IN')}</strong></span>
    </div>
    <p>We are working on your order and it will be dispatched soon. You will receive a shipping notification once your order is on its way.</p>
    <p style="text-align:center;margin-top:24px;"><a class="cta-btn" href="${process.env.CLIENT_URL}/orders">Track My Order</a></p>
  `);
  await sendEmail(user.email, `KKNaturals — Order #${orderId} is Being Processed`, html);
};

// ─── Order Status: Shipped ────────────────────────────────────────────────────
exports.sendOrderShippedEmail = async (user, order) => {
  const { orderId, total, items, courier_name, docket_number } = order;
  const now = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  const itemNames = items.map(i => `${i.name} (x${i.quantity})`).join(', ');
  const html = baseTemplate('Order Shipped', `
    <p>Dear <strong>${user.name}</strong>,</p>
    <p>Your order <strong>#${orderId}</strong> has been <strong>shipped</strong> and is on its way to you!</p>
    <div class="info-block">
      <span class="row"><span class="label">Order ID: </span><strong>#${orderId}</strong></span>
      <span class="row"><span class="label">Status: </span><strong>Shipped</strong></span>
      <span class="row"><span class="label">Shipped On: </span><strong>${now} (IST)</strong></span>
      ${courier_name ? `<span class="row"><span class="label">Courier: </span><strong>${courier_name}</strong></span>` : ''}
      ${docket_number ? `<span class="row"><span class="label">Tracking / Docket No: </span><strong>${docket_number}</strong></span>` : ''}
      <span class="row"><span class="label">Items: </span><strong>${itemNames}</strong></span>
      <span class="row"><span class="label">Order Total: </span><strong>Rs. ${parseFloat(total).toLocaleString('en-IN')}</strong></span>
    </div>
    <div class="alert-block">
      <strong>Payment Reminder:</strong> Please keep <strong>Rs. ${parseFloat(total).toLocaleString('en-IN')}</strong> ready as Cash on Delivery payment at the time of delivery.
    </div>
    <p>Your package is on its way. Expected delivery within <strong>2–5 business days</strong> depending on your location. Please ensure someone is available to receive the order.</p>
    <p style="text-align:center;margin-top:24px;"><a class="cta-btn" href="${process.env.CLIENT_URL}/orders">Track My Order</a></p>
  `);
  await sendEmail(user.email, `KKNaturals — Order #${orderId} Has Been Shipped`, html);
};

// ─── Order Status: Delivered ──────────────────────────────────────────────────
exports.sendOrderDeliveredEmail = async (user, order) => {
  const { orderId, total, items } = order;
  const now = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  const itemNames = items.map(i => `${i.name} (x${i.quantity})`).join(', ');
  const html = baseTemplate('Order Delivered Successfully', `
    <p>Dear <strong>${user.name}</strong>,</p>
    <p>Your order <strong>#${orderId}</strong> has been <strong>delivered successfully</strong>. We hope you love your purchase!</p>
    <div class="info-block">
      <span class="row"><span class="label">Order ID: </span><strong>#${orderId}</strong></span>
      <span class="row"><span class="label">Status: </span><strong>Delivered</strong></span>
      <span class="row"><span class="label">Delivered On: </span><strong>${now} (IST)</strong></span>
      <span class="row"><span class="label">Items: </span><strong>${itemNames}</strong></span>
      <span class="row"><span class="label">Amount Paid: </span><strong>Rs. ${parseFloat(total).toLocaleString('en-IN')}</strong></span>
    </div>
    <p>Thank you for shopping with <strong>KKNaturals</strong>! We hope you enjoy your 100% natural products. If you have any concerns about your order, please contact us immediately.</p>
    <p>We would love to hear your feedback. Please take a moment to rate your experience.</p>
    <p style="text-align:center;margin-top:24px;"><a class="cta-btn" href="${process.env.CLIENT_URL}/orders">View My Orders</a></p>
    <hr class="divider"/>
    <p style="font-size:12px;color:#999;text-align:center;">Have a concern? Contact us at <a href="mailto:${process.env.SENDER_EMAIL}">${process.env.SENDER_EMAIL}</a></p>
  `);
  await sendEmail(user.email, `KKNaturals — Order #${orderId} Delivered Successfully`, html);
};

// ─── 5. Password Changed Email ────────────────────────────────────────────────
exports.sendPasswordChangedEmail = async (user) => {
  const now = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  const html = baseTemplate('Password Changed Successfully', `
    <p>Dear <strong>${user.name}</strong>,</p>
    <p>Your <strong>KKNaturals</strong> account password has been changed successfully.</p>

    <div class="info-block">
      <span class="row"><span class="label">Account: </span><strong>${user.email}</strong></span>
      <span class="row"><span class="label">Changed On: </span><strong>${now} (IST)</strong></span>
    </div>

    <div class="alert-block">
      <strong>Was this not you?</strong> If you did not authorize this change, your account may be at risk. Please contact us immediately at <strong>${process.env.SENDER_EMAIL}</strong> and secure your account right away.
    </div>

    <p style="text-align:center;margin-top:24px;"><a class="cta-btn" href="${process.env.CLIENT_URL}/profile">Go to My Account</a></p>
  `);
  await sendEmail(user.email, 'KKNaturals — Your Password Has Been Changed', html);
};

// ─── 6. Password Reset Email ──────────────────────────────────────────────────
exports.sendPasswordResetEmail = async (user, resetLink) => {
  const html = baseTemplate('Password Reset Request', `
    <p>Dear <strong>${user.name}</strong>,</p>
    <p>We received a request to reset the password for your <strong>KKNaturals</strong> account. Click the button below to set a new password.</p>

    <p style="text-align:center;margin:28px 0;"><a class="cta-btn" href="${resetLink}">Reset My Password</a></p>

    <div class="info-block">
      <span class="row"><span class="label">Account: </span><strong>${user.email}</strong></span>
      <span class="row"><span class="label">Link Valid For: </span><strong>15 minutes</strong> from the time this email was sent</span>
    </div>

    <div class="alert-block">
      <strong>Did not request this?</strong> If you did not initiate a password reset, please ignore this email. Your password will remain unchanged and your account will not be affected.
    </div>

    <hr class="divider"/>
    <p style="font-size:12px;color:#999;">
      If the button above does not work, copy and paste the following link into your browser:<br/>
      <a class="text-link" href="${resetLink}" style="word-break:break-all;font-size:11px;">${resetLink}</a>
    </p>
  `);
  await sendEmail(user.email, 'KKNaturals — Password Reset Request', html);
};
