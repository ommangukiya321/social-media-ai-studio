import { StepCardIcon, StepInputIcon, StepWandIcon } from './icons';

const STEPS = [
  { num: '1', Icon: StepCardIcon, title: 'Choose a Feature', desc: 'Select the tool you want to use.' },
  { num: '2', Icon: StepInputIcon, title: 'Enter Your Input', desc: 'Add your topic, photo or idea.' },
  { num: '3', Icon: StepWandIcon, title: 'Get Amazing Results', desc: 'Get ready-to-use content instantly!' },
];

function StepArrow() {
  return (
    <span className="step-arrow" aria-hidden="true">
      <svg width="74" height="30" viewBox="0 0 74 30" fill="none">
        <path d="M4 22 C24 8 44 8 64 14" stroke="#2684FF" strokeWidth="3" strokeLinecap="round" strokeDasharray="2 7" className="arrow-dash" />
        <path d="M55 6l11 8-13 4" stroke="#075BFA" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    </span>
  );
}

export default function HowItWorks() {
  return (
    <section className="section how" id="how-it-works">
      <div className="container">
        <div className="section-head reveal">
          <span className="section-badge">✦ How It Works</span>
          <h2>
            Just <span className="grad-word">3 Simple Steps<svg className="word-underline" viewBox="0 0 120 14" preserveAspectRatio="none" aria-hidden="true"><path d="M3 10 C30 3 55 12 82 7 C95 5 108 6 117 8" fill="none" stroke="#2684FF" strokeWidth="5" strokeLinecap="round" /></svg></span> to Get Started
          </h2>
        </div>

        <div className="steps-row">
          {STEPS.map((s, i) => (
            <div className="step-item reveal" style={{ transitionDelay: `${i * 0.14}s` }} key={s.num}>
              <div className="step-wrap">
                <div className="step-circle">
                  <s.Icon size={138} />
                </div>
                <span className="step-num">{s.num}</span>
              </div>
              <h3>{s.title}</h3>
              <p>{s.desc}</p>
              {i < STEPS.length - 1 && <StepArrow />}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
