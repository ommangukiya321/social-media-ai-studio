import { Link } from 'react-router-dom';
import { RocketIcon, ArrowRight, Sparkle } from './icons';

export default function CTA() {
  return (
    <section className="section cta-section">
      <div className="container">
        <div className="cta-banner reveal">
          <Sparkle size={18} color="#FFC93C" className="banner-sparkle bs1" />
          <Sparkle size={13} color="#4D8FFF" className="banner-sparkle bs2" />
          <Sparkle size={22} color="#fff" className="banner-sparkle bs3" />
          <div className="cta-rocket float-rocket">
            <RocketIcon size={168} />
          </div>
          <div className="cta-copy">
            <h2>Ready to Create Something Amazing?</h2>
            <p>Start using Create AI today and take your social media to the next level.</p>
          </div>
          <Link to="/signup" className="btn btn-light cta-btn">
            Get Started Free <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
