import { useState } from 'react'
import { ParkingSquare, Eye, EyeOff, LockKeyhole, Mail, ArrowRight } from 'lucide-react'

const DEMO_EMAIL = 'attendant@parkflow.rw'
const DEMO_PASSWORD = 'ParkFlow@123'

export default function Login({ onLogin }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const submit = (event) => {
    event.preventDefault()
    if (email.trim().toLowerCase() === DEMO_EMAIL && password === DEMO_PASSWORD) { setError(''); onLogin() }
    else setError('Incorrect email or password. Please check the demo credentials below.')
  }
  return <main className="login-page">
    <section className="login-brand-panel">
      <div className="login-brand"><span className="brand-mark"><ParkingSquare size={22}/></span><span>Park<span>Flow</span></span></div>
      <div className="login-brand-copy"><span className="login-eyebrow">PARKING MANAGEMENT PLATFORM</span><h1>Smarter parking.<br/>Smoother operations.</h1><p>Manage parking spaces, register vehicles and keep every parking session organized from one place.</p><div className="login-feature"><span>✓</span> Live parking availability</div><div className="login-feature"><span>✓</span> Simple vehicle check-in and check-out</div><div className="login-feature"><span>✓</span> Clear session tracking</div></div>
      <div className="login-brand-footer">© 2026 ParkFlow · Parking operations made simpler.</div>
    </section>
    <section className="login-form-panel"><form className="login-card" onSubmit={submit}>
      <div className="login-mobile-brand"><span className="brand-mark"><ParkingSquare size={20}/></span> Park<span>Flow</span></div>
      <div className="login-heading"><span className="login-icon"><LockKeyhole size={20}/></span><h2>Attendant sign in</h2><p>Enter your account credentials to access the parking dashboard.</p></div>
      <label className="login-label">Email address<span className="login-input-wrap"><Mail size={17}/><input type="email" required autoComplete="username" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)}/></span></label>
      <label className="login-label">Password<span className="login-input-wrap"><LockKeyhole size={17}/><input type={showPassword ? 'text' : 'password'} required autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)}/><button className="password-toggle" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></span></label>
      {error && <p className="login-error" role="alert">{error}</p>}
      <button className="login-submit" type="submit">Sign in to ParkFlow <ArrowRight size={17}/></button>
      <div className="demo-credentials"><strong>Demo attendant credentials</strong><span>Email: {DEMO_EMAIL}</span><span>Password: {DEMO_PASSWORD}</span></div>
      <p className="login-security-note">Demo frontend only · No real account or server authentication</p>
    </form></section></main>
}
