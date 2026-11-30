import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, KeyRound, MailCheck, ShieldCheck, Undo2 } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { BrandMark, CampusHeroIllustration } from '../../components/illustrations/Illustrations'
import { Button } from '../../components/ui/Button'
import { Field, Input, Select } from '../../components/ui/Field'
import { ROLE_HOME } from '../../lib/format'
import { emailConfigured, sendVerificationCode } from '../../services/emailService'

/** Only USPF addresses may register. The database enforces this again. */
const USPF_EMAIL = /^[a-z0-9._%+-]+@uspf\.edu\.ph$/i
const CODE = /^\d{6}$/

const ROLES = [
  { value: 'student', label: 'Student' },
  { value: 'faculty', label: 'Faculty' },
  { value: 'personnel', label: 'Service personnel' },
]

export function Register() {
  const { repo, signIn, notify } = useApp()
  const navigate = useNavigate()

  const [step, setStep] = useState('details')
  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'student',
    schoolId: '',
    courseOrDepartment: '',
    yearLevel: '',
    contact: '',
    password: '',
    confirm: '',
  })
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }))

  const email = form.email.trim().toLowerCase()

  /** Asks the database for a code, then emails it with EmailJS. */
  async function sendCode() {
    if (!USPF_EMAIL.test(email)) {
      throw new Error('Use your USPF email address (name@uspf.edu.ph).')
    }
    if (!emailConfigured) {
      throw new Error(
        'Email sending is not set up yet. Add the three VITE_EMAILJS_* values to .env and restart the dev server.',
      )
    }
    setInfo('Sending your verification code…')
    const issued = await repo.requestCode(email, form.name.trim())
    await sendVerificationCode({ toEmail: email, toName: form.name.trim(), code: issued.code })
    setInfo(`We emailed a 6-digit code to ${email}. It expires in 10 minutes.`)
    setStep('code')
  }

  const handleDetails = async (event) => {
    event.preventDefault()
    if (busy) return
    setError('')
    if (form.name.trim().length < 2) {
      setError('Enter your full name.')
      return
    }
    if (!USPF_EMAIL.test(email)) {
      setError('Only @uspf.edu.ph addresses can register. Use your USPF account (name@uspf.edu.ph).')
      return
    }
    if (form.password.length < 8) {
      setError('Use a password with at least 8 characters.')
      return
    }
    if (form.password !== form.confirm) {
      setError('The two passwords do not match.')
      return
    }

    setBusy(true)
    try {
      await sendCode()
    } catch (err) {
      setError(err?.message || 'The verification code could not be sent.')
      setInfo('')
    } finally {
      setBusy(false)
    }
  }

  const handleVerify = async (event) => {
    event.preventDefault()
    if (busy) return
    setError('')
    if (!CODE.test(code.trim())) {
      setError('Enter the 6-digit code from the email.')
      return
    }

    setBusy(true)
    try {
      await repo.register({
        email,
        code: code.trim(),
        password: form.password,
        profile: {
          name: form.name.trim(),
          role: form.role,
          schoolId: form.schoolId.trim(),
          courseOrDepartment: form.courseOrDepartment.trim(),
          yearLevel: form.role === 'student' ? form.yearLevel.trim() : '',
          contact: form.contact.trim(),
        },
      })
      // Pick up the new account before opening its dashboard.
      await repo.load()
      const user = await signIn(email, form.password)
      notify(`Welcome, ${user.name}. Your CAMPUSTA account is ready.`, 'success')
      navigate(ROLE_HOME[user.role] ?? '/app', { replace: true })
    } catch (err) {
      setError(err?.message || 'The account could not be created.')
      setBusy(false)
    }
  }

  const resend = async () => {
    if (busy) return
    setError('')
    setBusy(true)
    try {
      await sendCode()
    } catch (err) {
      setError(err?.message || 'The code could not be resent.')
      setInfo('')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-panel">
        <Link to="/" className="brand" aria-label="Back to CAMPUSTA home">
          <BrandMark size={38} />
          <strong>CAMPUSTA</strong>
        </Link>

        <div className="stack" style={{ gap: 8 }}>
          <span className="eyebrow">
            <span className="dot" aria-hidden="true" />
            {step === 'code' ? 'Verify your USPF email' : 'Create an account'}
          </span>
          <h1 style={{ fontSize: 'clamp(1.7rem, 3vw, 2.2rem)' }}>
            {step === 'code' ? 'Check your inbox' : 'Register with your USPF email'}
          </h1>
          <p className="muted">
            {step === 'code'
              ? 'Enter the 6-digit code we sent you. It expires in 10 minutes, and your account is only created once it matches.'
              : 'Registration is limited to @uspf.edu.ph addresses. We email a 6-digit code to prove the address is yours.'}
          </p>
        </div>

        {step === 'details' ? (
          <form className="stack" onSubmit={handleDetails} noValidate>
            <Field label="Full name" htmlFor="reg-name" required>
              <Input
                id="reg-name"
                name="name"
                autoComplete="name"
                placeholder="Juan Dela Cruz"
                value={form.name}
                onChange={update('name')}
                required
              />
            </Field>

            <Field
              label="USPF email address"
              htmlFor="reg-email"
              required
              hint="Must end in @uspf.edu.ph — other domains are rejected."
            >
              <Input
                id="reg-email"
                name="email"
                type="email"
                autoComplete="username"
                placeholder="juan.delacruz@uspf.edu.ph"
                value={form.email}
                onChange={update('email')}
                aria-invalid={Boolean(error)}
                required
              />
            </Field>

            <Field label="I am a" htmlFor="reg-role" required>
              <Select id="reg-role" name="role" value={form.role} onChange={update('role')}>
                {ROLES.map((role) => (
                  <option key={role.value} value={role.value}>
                    {role.label}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Student / employee ID" htmlFor="reg-school-id" hint="Optional.">
              <Input
                id="reg-school-id"
                name="schoolId"
                placeholder="2024-00123"
                value={form.schoolId}
                onChange={update('schoolId')}
              />
            </Field>

            <Field label="Course or department" htmlFor="reg-course">
              <Input
                id="reg-course"
                name="courseOrDepartment"
                placeholder="BS Computer Science"
                value={form.courseOrDepartment}
                onChange={update('courseOrDepartment')}
              />
            </Field>

            {form.role === 'student' ? (
              <Field label="Year level" htmlFor="reg-year">
                <Input
                  id="reg-year"
                  name="yearLevel"
                  placeholder="3rd year"
                  value={form.yearLevel}
                  onChange={update('yearLevel')}
                />
              </Field>
            ) : null}

            <Field label="Contact number" htmlFor="reg-contact" hint="Optional.">
              <Input
                id="reg-contact"
                name="contact"
                type="tel"
                placeholder="0917 000 0000"
                value={form.contact}
                onChange={update('contact')}
              />
            </Field>

            <Field label="Password" htmlFor="reg-password" required hint="At least 8 characters.">
              <Input
                id="reg-password"
                name="password"
                type="password"
                autoComplete="new-password"
                placeholder="Choose a password"
                value={form.password}
                onChange={update('password')}
                required
              />
            </Field>

            <Field label="Confirm password" htmlFor="reg-confirm" required>
              <Input
                id="reg-confirm"
                name="confirm"
                type="password"
                autoComplete="new-password"
                placeholder="Type it again"
                value={form.confirm}
                onChange={update('confirm')}
                required
              />
            </Field>

            {error ? (
              <p
                className="error-text"
                role="alert"
                style={{ color: 'var(--danger)', fontSize: 'var(--fs-sm)', fontWeight: 600 }}
              >
                {error}
              </p>
            ) : null}

            {!emailConfigured ? (
              <div className="callout warning">
                <ShieldCheck size={17} aria-hidden="true" />
                <span>
                  Email sending is not configured yet. Add <code>VITE_EMAILJS_SERVICE_ID</code>,{' '}
                  <code>VITE_EMAILJS_TEMPLATE_ID</code> and <code>VITE_EMAILJS_PUBLIC_KEY</code> to{' '}
                  <code>.env</code>, then restart the dev server.
                </span>
              </div>
            ) : null}

            <Button type="submit" size="lg" block disabled={busy}>
              {busy ? 'Sending code…' : 'Send verification code'}
              {!busy ? <ArrowRight size={18} aria-hidden="true" /> : null}
            </Button>

            <p className="small muted center">
              Already registered? <Link to="/login">Sign in</Link>.
            </p>
          </form>
        ) : (
          <form className="stack" onSubmit={handleVerify} noValidate>
            <Field
              label="6-digit code"
              htmlFor="reg-code"
              required
              hint={`Sent to ${email}.`}
            >
              <Input
                id="reg-code"
                name="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="000000"
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, ''))}
                aria-invalid={Boolean(error)}
                required
              />
            </Field>

            {info ? (
              <div className="callout">
                <MailCheck size={17} aria-hidden="true" />
                <span>{info}</span>
              </div>
            ) : null}

            {error ? (
              <p
                className="error-text"
                role="alert"
                style={{ color: 'var(--danger)', fontSize: 'var(--fs-sm)', fontWeight: 600 }}
              >
                {error}
              </p>
            ) : null}

            <Button type="submit" size="lg" block disabled={busy}>
              {busy ? 'Creating your account…' : 'Verify and create account'}
              {!busy ? <KeyRound size={18} aria-hidden="true" /> : null}
            </Button>

            <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
              <Button type="button" variant="secondary" onClick={resend} disabled={busy}>
                Resend code
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setStep('details')
                  setCode('')
                  setError('')
                  setInfo('')
                }}
                disabled={busy}
              >
                <Undo2 size={16} aria-hidden="true" />
                Edit my details
              </Button>
            </div>
          </form>
        )}

        <div className="callout success">
          <ShieldCheck size={17} aria-hidden="true" />
          <span>
            Passwords are hashed inside Supabase, and only <code>@uspf.edu.ph</code> addresses can
            register. Everything else in this build is fictional sample data.
          </span>
        </div>
        <p className="xs muted">
          CAMPUSTA is a student project prototype and is not an official USPF system.
        </p>
      </div>

      <aside className="auth-aside">
        <span className="badge badge-yellow" style={{ alignSelf: 'flex-start' }}>
          USPF · CCS · WSAT 2
        </span>
        <h2>One USPF account, four dashboards</h2>
        <p>
          Students and faculty report concerns, service personnel resolve them, and administrators
          verify the work.
        </p>
        <div className="art-frame">
          <CampusHeroIllustration />
        </div>
        <ul className="stack-sm">
          {[
            'Only @uspf.edu.ph addresses can create an account',
            'A 6-digit code is emailed with EmailJS before the account exists',
            'Your password is stored as a bcrypt hash inside Supabase',
          ].map((item) => (
            <li key={item} className="row" style={{ gap: 8, alignItems: 'flex-start' }}>
              <span
                aria-hidden="true"
                style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--yellow)', marginTop: 7 }}
              />
              <span className="small" style={{ color: '#c3d1e8' }}>
                {item}
              </span>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}
