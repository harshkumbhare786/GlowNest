# 📧 Email Configuration Guide for GlowNest

Your email system is now configured with **dual providers** for maximum reliability!

## ✅ Current Setup

### Email Provider 1: Gmail SMTP (Already Configured)
- Status: ✅ **Active**
- Provider: Gmail SMTP
- From: kumbhareharsh786@gmail.com
- Configuration: Already in `.env` file

### Email Provider 2: Resend (Recommended - Optional)
- Status: ⚠️ **Optional Upgrade**
- Provider: Resend.com
- Benefits: More reliable, better deliverability, transactional email specialist
- Cost: **FREE for 100 emails/day**, then $20/month for 50,000 emails

## 🔧 How It Works Now

The system uses a **smart fallback strategy**:

1. **Try Resend first** (if API key is configured)
   - Fast, reliable, designed for transactional emails
   - Better inbox placement (less likely to go to spam)
   
2. **Fallback to Gmail SMTP** (if Resend fails or not configured)
   - Your current working setup
   - Emails from kumbhareharsh786@gmail.com

## 🚀 To Add Resend (Optional but Recommended)

### Step 1: Create Resend Account
1. Go to: https://resend.com/signup
2. Sign up with your email
3. Verify your email address

### Step 2: Get API Key
1. After login, go to: https://resend.com/api-keys
2. Click "Create API Key"
3. Name it: "GlowNest Production"
4. Copy the API key (starts with `re_`)

### Step 3: Add to Render Environment Variables
1. Go to: https://dashboard.render.com
2. Select your GlowNest backend service
3. Go to "Environment" tab
4. Click "Add Environment Variable"
5. Add:
   - **Key**: `RESEND_API_KEY`
   - **Value**: `re_your_api_key_here`
6. Click "Save Changes"
7. Service will auto-redeploy

### Step 4: Verify Domain (For Production)
To send from `orders@glownest.com` instead of `kumbhareharsh786@gmail.com`:

1. In Resend dashboard, go to "Domains"
2. Click "Add Domain"
3. Enter: `glownest.com` (or your domain)
4. Add the DNS records they provide to your domain registrar
5. Wait for verification (5-30 minutes)
6. Update your `.env` and Render:
   ```
   SMTP_FROM=GlowNest Orders <orders@glownest.com>
   ```

## 📧 Email Features

Your emails now include:

✅ **Professional HTML Design**
- GlowNest branding with gradient header
- Order summary with items table
- Delivery address
- Payment confirmation badge

✅ **PDF Invoice Attached**
- Auto-generated invoice PDF
- Attached to every order confirmation email

✅ **Order Details**
- Order ID, date, payment method, status
- Complete item breakdown with quantities and prices
- Total amount paid

✅ **Call-to-Action Button**
- "View My Orders" button links to customer account

✅ **Mobile Responsive**
- Looks great on all devices

## 🧪 Testing

### Test Email Delivery:
1. Place a test order on your website
2. Complete payment with Razorpay
3. Check your email inbox for order confirmation
4. Check spam folder if not in inbox

### Check Backend Logs:
On Render dashboard, check "Logs" tab for:
```
✅ Email sent successfully via resend
```
or
```
✅ Email sent successfully via smtp
```

## 🔍 Troubleshooting

### Emails Not Arriving?

**Check 1: Backend Logs**
- Go to Render dashboard → Your service → Logs
- Look for email sending logs
- Check for any error messages

**Check 2: Spam Folder**
- Gmail SMTP emails may land in spam initially
- Mark as "Not Spam" to train Gmail

**Check 3: Gmail SMTP Authentication**
- Make sure "Less secure app access" is enabled
- Or use "App Password" instead of regular password
- Generate App Password: https://myaccount.google.com/apppasswords

**Check 4: Environment Variables**
Make sure these are set on Render:
- `SMTP_HOST=smtp.gmail.com`
- `SMTP_PORT=587`
- `SMTP_USER=kumbhareharsh786@gmail.com`
- `SMTP_PASS=your_app_password`
- `SMTP_FROM=GlowNest <kumbhareharsh786@gmail.com>`

## 💡 Best Practices

1. **For Development**: Use Gmail SMTP (free, easy)
2. **For Production**: Upgrade to Resend (more reliable)
3. **Domain Email**: Eventually send from `orders@yourdomain.com`
4. **Monitor**: Check Render logs regularly
5. **Test**: Send test orders to different email providers (Gmail, Yahoo, Outlook)

## 📊 Email Delivery Stats

After adding Resend, you can track:
- Emails sent
- Delivery rate
- Open rate (if you enable tracking)
- Bounce rate
- Failed deliveries

Dashboard: https://resend.com/emails

## 🆘 Need Help?

**Email Not Working?**
1. Check Render logs for errors
2. Verify environment variables
3. Test Gmail app password
4. Consider adding Resend

**Current Status:**
- ✅ Email system is configured
- ✅ SMTP fallback is active
- ⏳ Resend upgrade is optional

---

**Note**: The system will work perfectly with just Gmail SMTP. Resend is an optional upgrade for better reliability and professional email sending.
