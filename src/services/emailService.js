import emailjs from '@emailjs/browser'

/**
 * Sends the registration verification code with EmailJS.
 *
 * The three values below are public identifiers from the EmailJS dashboard
 * (Email Services → Service ID, Email Templates → Template ID, Account → Public Key).
 * They are meant to be visible in the browser. The Gmail account/app password lives
 * only inside EmailJS, never in this project.
 */
const env = import.meta.env ?? {}
const read = (value) => String(value ?? '').trim()

const serviceId = read(env.VITE_EMAILJS_SERVICE_ID)
const templateId = read(env.VITE_EMAILJS_TEMPLATE_ID)
const publicKey = read(env.VITE_EMAILJS_PUBLIC_KEY)

export const emailConfigured = Boolean(serviceId && templateId && publicKey)

export async function sendVerificationCode({ toEmail, toName, code, expiresIn = '10 minutes' }) {
  if (!emailConfigured) {
    throw new Error(
      'Email sending is not configured. Add VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID and VITE_EMAILJS_PUBLIC_KEY to .env, then restart the dev server.',
    )
  }

  try {
    await emailjs.send(
      serviceId,
      templateId,
      {
        to_email: toEmail,
        to_name: toName || toEmail,
        passcode: code,
        expires_in: expiresIn,
        title: 'Your CAMPUSTA verification code',
        name: 'CAMPUSTA',
      },
      { publicKey },
    )
  } catch (error) {
    const detail = error?.text || error?.message || 'EmailJS rejected the request.'
    throw new Error(`The verification email could not be sent. ${detail}`)
  }
}
