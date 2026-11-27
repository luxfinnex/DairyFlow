
import { useState } from 'react'
import type { FormEvent, CSSProperties } from 'react'
import { supabase } from './lib/supabase'

type Screen = 'welcome' | 'signin' | 'signup' | 'farm'

const fieldStyle: CSSProperties = {
  display: 'block',
  width: '100%',
  boxSizing: 'border-box',
  padding: '13px 14px',
  border: '1px solid #bdcfc1',
  borderRadius: '10px',
  backgroundColor: '#ffffff',
  color: '#173c2b',
  fontSize: '14px',
  fontFamily: 'Arial, sans-serif',
  outlineColor: '#16834b',
  WebkitTextFillColor: '#173c2b',
  caretColor: '#16834b',
  opacity: 1,
}

const labelStyle: CSSProperties = {
  display: 'block',
  margin: '16px 0 7px',
  color: '#284e35',
  fontSize: '13px',
  fontWeight: 700,
}

const primaryButton: CSSProperties = {
  width: '100%',
  padding: '14px 18px',
  marginTop: '20px',
  border: 'none',
  borderRadius: '10px',
  background: '#16834b',
  color: '#ffffff',
  fontSize: '14px',
  fontWeight: 700,
  cursor: 'pointer',
}

export default function Welcome() {
  const [screen, setScreen] = useState<Screen>('welcome')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [farmName, setFarmName] = useState('')
  const [location, setLocation] = useState('')
  const [cowCount, setCowCount] = useState('0')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      if (screen === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name } },
        })

        if (error) throw error

        if (data.session) {
          setMessage('Account created. Please register your farm below.')
          setScreen('farm')
        } else {
          setMessage('Account created. Check your email to confirm your address, then sign in.')
          setScreen('signin')
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })

        if (error) throw error

        setScreen('farm')
        setMessage('Signed in successfully. Register or continue with your farm details.')
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Something went wrong.')
    } finally {
      setLoading(false)
    }
  }

  async function handleFarm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError) throw userError

      if (!user) {
        setMessage('Your session has expired. Please sign in before registering your farm.')
        setScreen('signin')
        return
      }

      const cleanFarmName = farmName.trim()
      const parsedCowCount = Number(cowCount)

      if (!cleanFarmName) {
        setMessage('Please enter your farm name.')
        return
      }

      if (!Number.isInteger(parsedCowCount) || parsedCowCount < 0) {
        setMessage('Please enter a valid whole number of cows (zero or more).')
        return
      }

      const { error: insertError } = await supabase
        .from('farms')
        .insert({
          owner_id: user.id,
          farm_name: cleanFarmName,
          location: location.trim() || null,
          cow_count: parsedCowCount,
        })

      if (insertError) throw insertError

      setMessage(`Success! ${cleanFarmName} has been saved to your DairyFlow account.`)
      setFarmName('')
      setLocation('')
      setCowCount('0')
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unexpected error occurred.'
      setMessage(`Could not save your farm: ${errorMessage}`)
    } finally {
      setLoading(false)
    }
  }

  function goTo(next: Screen) {
    setMessage('')
    setScreen(next)
  }

  return (
    <main className="dairy-app">
      <style>{`
        * { box-sizing: border-box; }
        .dairy-app {
          min-height: 100vh;
          background: #f7faf6;
          color: #173c2b;
          font-family: Arial, sans-serif;
          overflow: hidden;
        }
        .topbar {
          min-height: 76px;
          padding: 16px 6%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          background: #ffffff;
          border-bottom: 1px solid #e0e9e1;
        }
        .brand {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 22px;
          font-weight: 800;
          color: #173c2b;
        }
        .brand-icon {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          border-radius: 12px;
          background: #16834b;
          color: #ffffff;
        }
        .nav-note { color: #526d5a; font-size: 13px; }
        .hero {
          max-width: 1250px;
          margin: auto;
          padding: 65px 6%;
          display: grid;
          grid-template-columns: 0.9fr 1.1fr;
          align-items: center;
          gap: 35px;
        }
        .eyebrow {
          display: inline-block;
          padding: 9px 13px;
          border-radius: 30px;
          background: #e2f3e6;
          color: #146b3b;
          font-size: 12px;
          font-weight: 700;
        }
        h1 {
          margin: 22px 0 18px;
          color: #173c2b;
          font-size: clamp(38px, 5vw, 63px);
          line-height: 1.1;
          letter-spacing: -2px;
        }
        h1 span { color: #16834b; }
        .intro { color: #526d5a; font-size: 15px; line-height: 1.8; }
        .actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 25px; }
        .btn {
          padding: 14px 18px;
          border: 0;
          border-radius: 10px;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
        }
        .primary { background: #16834b; color: #ffffff; }
        .secondary { background: #ffffff; color: #173c2b; border: 1px solid #bdcfc1; }
        .trust { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 25px; color: #526d5a; font-size: 12px; }
        .visual { min-width: 0; }
        .scene {
          overflow: hidden;
          border: 1px solid #d7e6d8;
          border-radius: 23px;
          background: linear-gradient(160deg, #e3f4e4, #f6f8e9);
          box-shadow: 0 18px 45px #244e3012;
        }
        .scene-head {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          padding: 20px;
          color: #345c3f;
          font-size: 11px;
          font-weight: 700;
        }
        .art { display: block; width: 100%; height: auto; }
        .cow { animation: bob 3s ease-in-out infinite; }
        .milk-flow { stroke-dasharray: 5 7; animation: flow 1s linear infinite; }
        .truck { animation: moveTruck 4s ease-in-out infinite; }
        .carton { animation: moveCarton 3s linear infinite; }
        .carton.two { animation-delay: -1s; }
        .carton.three { animation-delay: -2s; }
        @keyframes bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
        @keyframes flow { to { stroke-dashoffset: -24; } }
        @keyframes moveTruck { 0%,100% { transform: translateX(0); } 50% { transform: translateX(9px); } }
        @keyframes moveCarton { 0% { transform: translateX(-10px); opacity: .4; } 20%,80% { opacity: 1; } 100% { transform: translateX(28px); opacity: .4; } }
        .steps { display: grid; grid-template-columns: repeat(3, 1fr); gap: 9px; padding: 0 14px 15px; }
        .step { padding: 12px 10px; border-radius: 10px; background: #ffffff; }
        .step-num { color: #16834b; font-size: 10px; font-weight: 800; }
        .step-title { margin-top: 5px; color: #234b32; font-size: 12px; font-weight: 700; }
        .step-desc { margin-top: 4px; color: #526d5a; font-size: 10px; line-height: 1.5; }
        .form-wrap {
          min-height: calc(100vh - 76px);
          display: grid;
          place-items: center;
          padding: 35px 18px;
        }
        .auth-card {
          width: 100%;
          max-width: 440px;
          padding: 32px;
          border: 1px solid #dfe9e1;
          border-radius: 20px;
          background: #ffffff;
          color: #173c2b;
          box-shadow: 0 18px 45px #244e3010;
        }
        .back {
          margin-bottom: 23px;
          padding: 0;
          border: 0;
          background: transparent;
          color: #345c3f;
          cursor: pointer;
        }
        .auth-card h2 { margin: 0 0 9px; color: #173c2b; font-size: 27px; }
        .sub { margin: 0 0 23px; color: #526d5a; font-size: 14px; line-height: 1.7; }
        .auth-input {
          display: block;
          width: 100%;
          box-sizing: border-box;
          padding: 13px 14px;
          border: 1px solid #bdcfc1;
          border-radius: 10px;
          background: #ffffff !important;
          color: #173c2b !important;
          -webkit-text-fill-color: #173c2b !important;
          caret-color: #16834b;
          font-size: 14px;
          font-family: Arial, sans-serif;
          opacity: 1;
          outline-color: #16834b;
        }
        .auth-input::placeholder {
          color: #75877a !important;
          -webkit-text-fill-color: #75877a !important;
          opacity: 1;
        }
        .auth-input:focus {
          border-color: #16834b;
          box-shadow: 0 0 0 3px #16834b18;
        }
        .field { display: block; margin: 16px 0 7px; color: #284e35; font-size: 13px; font-weight: 700; }
        .full { width: 100%; margin-top: 20px; }
        .notice {
          margin-top: 16px;
          padding: 12px;
          border-radius: 9px;
          background: #e9f6eb;
          color: #214f31;
          font-size: 13px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }
        .switch { margin-top: 20px; color: #526d5a; font-size: 13px; text-align: center; }
        .text-btn { border: 0; background: transparent; color: #16834b; font-weight: 700; cursor: pointer; }
        .fine { margin-top: 20px; color: #526d5a; font-size: 11px; line-height: 1.7; text-align: center; }
        .farm-symbol {
          width: 58px;
          height: 58px;
          display: grid;
          place-items: center;
          margin-bottom: 20px;
          border-radius: 17px;
          background: #e5f4e9;
          color: #16834b;
          font-size: 28px;
        }
        button:disabled { opacity: .65; cursor: wait; }
        @media(max-width: 820px) {
          .hero { grid-template-columns: 1fr; padding: 40px 5%; }
          .visual { width: 100%; max-width: 620px; margin: auto; }
        }
        @media(max-width: 480px) {
          .topbar { min-height: 68px; padding: 12px 5%; }
          .brand { font-size: 19px; }
          .nav-note { font-size: 11px; }
          .hero { padding-top: 32px; }
          h1 { font-size: 40px; letter-spacing: -1.5px; }
          .auth-card { padding: 25px 19px; }
          .steps { gap: 6px; padding: 0 9px 11px; }
          .step { padding: 10px 7px; }
          .step-title { font-size: 11px; }
          .step-desc { font-size: 9px; }
        }
        @media(prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation: none !important; }
        }
      `}</style>

      <header className="topbar">
        <div className="brand"><div className="brand-icon">D</div>DairyFlow</div>
        <div className="nav-note">Smarter dairy management</div>
      </header>

      {screen === 'welcome' && (
        <section className="hero">
          <div>
            <div className="eyebrow">● YOUR FARM, IN SYNC</div>
            <h1>From fresh milk to <span>fresh possibilities.</span></h1>
            <p className="intro">
              One simple place to manage your dairy farm. Track milk production,
              organise records, monitor sales and understand your farm's performance.
            </p>
            <div className="actions">
              <button className="btn primary" onClick={() => goTo('signup')}>Create your account →</button>
              <button className="btn secondary" onClick={() => goTo('signin')}>Sign in</button>
            </div>
            <div className="trust"><span>✓ Organised farm records</span><span>✓ Built for dairy farmers</span></div>
          </div>

          <div className="visual">
            <div className="scene">
              <div className="scene-head"><span>THE DAIRY JOURNEY</span><span>● ANIMATED</span></div>
              <svg className="art" viewBox="0 0 620 365" role="img" aria-label="Cow milking, milk delivery truck, dairy factory and moving milk cartons">
                <rect width="620" height="365" fill="#eaf5e6"/>
                <circle cx="536" cy="52" r="22" fill="#f5d77d"/>
                <path d="M0 130 Q100 80 205 130T410 125T620 130V365H0Z" fill="#c4e3bc"/>
                <path d="M0 205Q120 165 250 205T480 190T620 205V365H0Z" fill="#8fc48a"/>
                <g transform="translate(20 100)">
                  <rect width="184" height="133" rx="8" fill="#f8f2df" stroke="#c9d9c5"/>
                  <path d="M-5 18L92 -28L190 18" fill="#789f72"/>
                  <rect x="18" y="20" width="148" height="94" fill="#d9ebd2"/>
                  <g className="cow">
                    <ellipse cx="88" cy="68" rx="47" ry="27" fill="#fffdf5" stroke="#c7d6c5" strokeWidth="2"/>
                    <path d="M63 49L50 29L79 46M106 47L128 31L120 55" fill="#fffdf5" stroke="#c7d6c5" strokeWidth="2"/>
                    <path d="M65 47L85 52L78 70L61 65M104 69L122 58L132 77L113 86" fill="#344137"/>
                    <ellipse cx="139" cy="68" rx="19" ry="17" fill="#fffdf5" stroke="#c7d6c5" strokeWidth="2"/>
                    <ellipse cx="151" cy="76" rx="11" ry="8" fill="#e6b8a7"/>
                    <circle cx="141" cy="64" r="2.5" fill="#24382b"/>
                    <path d="M56 86V111M80 89V111M111 89V111M130 83V111" stroke="#fffdf5" strokeWidth="9" strokeLinecap="round"/>
                    <path d="M46 67Q34 57 42 46" stroke="#344137" strokeWidth="3" fill="none"/>
                    <ellipse cx="95" cy="94" rx="14" ry="8" fill="#e5b4a1"/>
                  </g>
                  <path d="M86 99V124M98 99V124M110 99V124" stroke="#79a7bd" strokeWidth="3"/>
                  <path className="milk-flow" d="M86 110V129M98 110V129M110 110V129" stroke="#fff" strokeWidth="3"/>
                  <rect x="75" y="125" width="47" height="7" rx="3" fill="#7fa7b9"/>
                </g>
                <g transform="translate(227 198)">
                  <rect x="0" y="0" width="152" height="92" rx="6" fill="#e3efdd"/>
                  <path d="M0 12L76 -14L152 12" fill="#79a576"/>
                  <g className="truck">
                    <rect x="7" y="35" width="112" height="43" rx="8" fill="#fff" stroke="#92b49b" strokeWidth="2"/>
                    <rect x="18" y="43" width="90" height="5" rx="2" fill="#238b53"/>
                    <text x="63" y="66" fontSize="10" fontWeight="700" textAnchor="middle" fill="#267249">FRESH MILK</text>
                    <path d="M119 48H140L159 64V78H119Z" fill="#238b53"/>
                    <path d="M132 52H140L152 64H132Z" fill="#bfe6ee"/>
                    <circle cx="32" cy="80" r="10" fill="#34483b"/><circle cx="32" cy="80" r="4" fill="#d3e2d4"/>
                    <circle cx="140" cy="80" r="10" fill="#34483b"/><circle cx="140" cy="80" r="4" fill="#d3e2d4"/>
                  </g>
                </g>
                <g transform="translate(421 97)">
                  <rect x="0" y="35" width="170" height="137" rx="4" fill="#f8fbf2" stroke="#b9d0b9" strokeWidth="2"/>
                  <path d="M-8 36L85 0L178 36" fill="#719b70"/>
                  <rect x="17" y="54" width="136" height="92" fill="#dcebd6"/>
                  <rect x="29" y="65" width="31" height="42" fill="#a2c9b2"/>
                  <rect x="69" y="65" width="31" height="42" fill="#a2c9b2"/>
                  <rect x="109" y="65" width="31" height="42" fill="#a2c9b2"/>
                  <rect x="51" y="116" width="68" height="29" rx="3" fill="#23844b"/>
                  <text x="85" y="128" fontSize="8" textAnchor="middle" fill="#fff" fontWeight="700">DAIRY</text>
                  <text x="85" y="138" fontSize="8" textAnchor="middle" fill="#fff" fontWeight="700">FACTORY</text>
                </g>
                <g transform="translate(389 281)">
                  <rect width="207" height="8" rx="3" fill="#59886a"/>
                  <rect x="8" y="8" width="191" height="12" rx="3" fill="#d0e0d1"/>
                  <path d="M18 20V45M57 20V45M96 20V45M135 20V45M174 20V45" stroke="#71947a" strokeWidth="4"/>
                  <g className="carton">
                    <path d="M10 -24H34L39 -17V3H10Z" fill="#fff" stroke="#a4c5ab" strokeWidth="1.5"/>
                    <path d="M10 -24L17 -32H29L34 -24Z" fill="#238b53"/>
                    <rect x="15" y="-15" width="17" height="11" rx="2" fill="#d9edda"/>
                  </g>
                  <g className="carton two">
                    <path d="M70 -24H94L99 -17V3H70Z" fill="#fff" stroke="#a4c5ab" strokeWidth="1.5"/>
                    <path d="M70 -24L77 -32H89L94 -24Z" fill="#238b53"/>
                    <rect x="75" y="-15" width="17" height="11" rx="2" fill="#d9edda"/>
                  </g>
                  <g className="carton three">
                    <path d="M130 -24H154L159 -17V3H130Z" fill="#fff" stroke="#a4c5ab" strokeWidth="1.5"/>
                    <path d="M130 -24L137 -32H149L154 -24Z" fill="#238b53"/>
                    <rect x="135" y="-15" width="17" height="11" rx="2" fill="#d9edda"/>
                  </g>
                </g>
                <g transform="translate(24 281)">
                  <rect width="150" height="56" rx="10" fill="#fff"/>
                  <circle cx="22" cy="23" r="12" fill="#e1f3e4"/>
                  <path d="M17 23L21 27L28 18" stroke="#23834b" strokeWidth="2.5" fill="none"/>
                  <text x="42" y="22" fontSize="11" fontWeight="700" fill="#28553a">Fresh &amp; tracked</text>
                  <text x="42" y="37" fontSize="9" fill="#526d5a">Farm to factory</text>
                </g>
              </svg>
              <div className="steps">
                <div className="step"><div className="step-num">01 / FARM</div><div className="step-title">Milk collection</div><div className="step-desc">From dairy herds</div></div>
                <div className="step"><div className="step-num">02 / PROCESS</div><div className="step-title">Delivery</div><div className="step-desc">To the factory</div></div>
                <div className="step"><div className="step-num">03 / PACKAGE</div><div className="step-title">Milk cartons</div><div className="step-desc">Packed with care</div></div>
              </div>
            </div>
          </div>
        </section>
      )}

      {(screen === 'signin' || screen === 'signup') && (
        <section className="form-wrap">
          <div className="auth-card">
            <button className="back" onClick={() => goTo('welcome')}>← Back to home</button>
            <div className="farm-symbol">{screen === 'signup' ? '+' : '↗'}</div>
            <h2>{screen === 'signup' ? 'Create your account' : 'Welcome back'}</h2>
            <p className="sub">
              {screen === 'signup' ? 'Start organising your dairy farm with DairyFlow.' : 'Sign in to continue to your DairyFlow workspace.'}
            </p>
            <form onSubmit={handleAuth}>
              {screen === 'signup' && (
                <>
                  <label style={labelStyle} htmlFor="full-name">Full name</label>
                  <input style={fieldStyle} id="full-name" autoComplete="name" required value={name} onChange={e => setName(e.target.value)} placeholder="Your full name" />
                </>
              )}
              <label style={labelStyle} htmlFor="email">Email address</label>
              <input style={fieldStyle} id="email" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
              <label style={labelStyle} htmlFor="password">Password</label>
              <input style={fieldStyle} id="password" type="password" autoComplete={screen === 'signup' ? 'new-password' : 'current-password'} minLength={6} required value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 6 characters" />
              <button style={primaryButton} type="submit" disabled={loading}>
                {loading ? 'Please wait...' : screen === 'signup' ? 'Create account' : 'Sign in securely'}
              </button>
            </form>
            {message && <div className="notice" role="status">{message}</div>}
            <div className="switch">
              {screen === 'signup' ? 'Already have an account?' : "Don't have an account?"}
              <button className="text-btn" onClick={() => goTo(screen === 'signup' ? 'signin' : 'signup')}>
                {screen === 'signup' ? ' Sign in' : ' Create one'}
              </button>
            </div>
            <p className="fine">Your account is managed securely through Supabase. Never share your password.</p>
          </div>
        </section>
      )}

      {screen === 'farm' && (
        <section className="form-wrap">
          <div className="auth-card">
            <button className="back" onClick={() => goTo('welcome')}>← Back to home</button>
            <div className="farm-symbol">⌂</div>
            <h2>Register your farm</h2>
            <p className="sub">Let's start with a few details about your dairy farm.</p>
            <form onSubmit={handleFarm}>
              <label style={labelStyle} htmlFor="farm-name">Farm name</label>
              <input style={fieldStyle} id="farm-name" required value={farmName} onChange={e => setFarmName(e.target.value)} placeholder="e.g. Green Valley Dairy" />
              <label style={labelStyle} htmlFor="farm-location">Farm location</label>
              <input style={fieldStyle} id="farm-location" value={location} onChange={e => setLocation(e.target.value)} placeholder="Town, county" />
              <label style={labelStyle} htmlFor="cow-count">Number of cows</label>
              <input style={fieldStyle} id="cow-count" type="number" min="0" required value={cowCount} onChange={e => setCowCount(e.target.value)} />
              <button style={primaryButton} type="submit" disabled={loading}>
                {loading ? 'Saving farm...' : 'Register farm →'}
              </button>
            </form>
            {message && <div className="notice" role="status">{message}</div>}
            <p className="fine">Your farm details will be saved securely to your DairyFlow account.</p>
          </div>
        </section>
      )}
    </main>
  )
}
