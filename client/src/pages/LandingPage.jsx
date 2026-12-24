import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Leaf,
  PackagePlus,
  Recycle,
  ShieldCheck,
  Sparkles,
  Users,
  Wrench,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  AnimatedCounter,
  Badge,
  Button,
  Card,
  Reveal,
} from '../components/ui';
import './LandingPage.css';

const STEPS = [
  {
    num: '1',
    title: 'List Surplus Materials',
    desc: 'Workshops, studios, and businesses post offcuts, leftover stock, packaging, or reusable components instead of sending them to landfill.',
  },
  {
    num: '2',
    title: 'Discover & Request',
    desc: 'Students, makers, small businesses, and community organizations browse available materials by category and submit pickup requests.',
  },
  {
    num: '3',
    title: 'Coordinate & Reuse',
    desc: 'Providers approve requests, coordinate handoff, and keep valuable materials circulating in creative and productive projects.',
  },
];

const BENEFITS = [
  {
    icon: Leaf,
    title: 'Measurable Waste Reduction',
    desc: 'Divert usable timber, textiles, metals, electronics, and packaging away from disposal streams.',
  },
  {
    icon: Sparkles,
    title: 'Accessible for Creators',
    desc: 'Students and independent makers gain affordable access to quality materials for prototypes and builds.',
  },
  {
    icon: Users,
    title: 'One Account, Both Sides',
    desc: 'Provide surplus one week and seek materials the next—no separate accounts or rigid role lock-in.',
  },
  {
    icon: ShieldCheck,
    title: 'Moderated & Trustworthy',
    desc: 'Protected admin oversight ensures safe listings, verified exchanges, and healthy community standards.',
  },
];

const CATEGORY_SHOWCASE = [
  {
    name: 'Wood',
    icon: 'TREE',
    description: 'Offcuts, boards, pallets',
    image: 'https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=900&q=82',
  },
  {
    name: 'Metal',
    icon: 'METAL',
    description: 'Sheet, tubing, fittings',
    image: 'https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=900&q=82',
  },
  {
    name: 'Plastic',
    icon: 'PLASTIC',
    description: 'Panels, containers, resin',
    image: 'https://images.unsplash.com/photo-1536939459926-301728717817?auto=format&fit=crop&w=900&q=82',
  },
  {
    name: 'Fabric',
    icon: 'FABRIC',
    description: 'Textiles and remnants',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=900&q=82',
  },
  {
    name: 'Electronics',
    icon: 'ELECTRONICS',
    description: 'Components and equipment',
    image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=900&q=82',
  },
  {
    name: 'Construction',
    icon: 'CONSTRUCTION',
    description: 'Tiles, fixtures, salvaged goods',
    image: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=900&q=82',
  },
];

export function LandingPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [impact, setImpact] = useState(null);

  const handleExploreMaterials = () => navigate('/app/seeker');
  const handleStartSharing = () =>
    navigate(isAuthenticated ? '/app/provider' : '/register');

  useEffect(() => {
    let active = true;
    api.get('/impact')
      .then((response) => {
        if (active && response.data?.success) setImpact(response.data.impact);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      {/* Hero */}
      <section className="rr-hero">
        <div className="rr-container rr-hero__grid">
          <div className="rr-hero__copy">
            <Badge variant="emerald">
              <Recycle size={14} />
              Circular-Economy Material Marketplace
            </Badge>
            <h1 className="rr-hero__title">
              Waste Less.{' '}
              <span className="rr-hero__title-accent">Create More.</span>
            </h1>
            <p className="rr-hero__lead">
              ReRoute connects workshops and businesses with surplus materials to
              students, creators, small businesses, and organizations ready to
              turn leftovers into their next project.
            </p>
            <div className="rr-hero__actions">
              <Button
                variant="primary"
                size="lg"
                onClick={handleExploreMaterials}
                rightIcon={<ArrowRight size={17} />}
              >
                Explore Materials
              </Button>
              <Button
                variant="outline"
                size="lg"
                onClick={handleStartSharing}
                leftIcon={<PackagePlus size={17} />}
              >
                Start Sharing
              </Button>
            </div>
            <p className="rr-hero__subnote">
              <CheckCircle2 size={15} color="var(--color-primary-600)" />
              Every member can both provide surplus and seek materials.
            </p>
          </div>

          <div className="rr-hero__visual" aria-label="Reclaimed materials collage">
            <div className="rr-hero__shape rr-hero__shape--one" />
            <div className="rr-hero__shape rr-hero__shape--two" />
            <figure className="rr-hero__photo rr-hero__photo--main">
              <img
                src="https://images.unsplash.com/photo-1449247613801-ab06418e2861?auto=format&fit=crop&w=1000&q=88"
                alt="Reclaimed wood in a creative workshop"
                loading="eager"
                onError={(event) => {
                  event.currentTarget.style.display = 'none';
                }}
              />
              <figcaption>Reclaimed wood</figcaption>
            </figure>
            <figure className="rr-hero__photo rr-hero__photo--metal">
              <img
                src="https://images.unsplash.com/photo-1504917595217-d4dc5ebe6122?auto=format&fit=crop&w=700&q=86"
                alt="Recycled metal in an industrial workshop"
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.style.display = 'none';
                }}
              />
            </figure>
            <figure className="rr-hero__photo rr-hero__photo--fabric">
              <img
                src="https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=700&q=86"
                alt="Reusable fabric materials"
                loading="lazy"
                onError={(event) => {
                  event.currentTarget.style.display = 'none';
                }}
              />
            </figure>
            {impact && (
              <>
                <div className="rr-hero__float-card rr-hero__float-card--top">
                  <Recycle size={17} />
                  <div>
                    <strong>{impact.activeListings}</strong>
                    <span>active listings</span>
                  </div>
                </div>
                <div className="rr-hero__float-card rr-hero__float-card--bottom">
                  <CheckCircle2 size={17} />
                  <div>
                    <strong>{impact.completedExchanges}</strong>
                    <span>completed exchanges</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="rr-section rr-section--alt">
        <div className="rr-container">
          <div className="rr-section__head">
            <Badge variant="emerald">How It Works</Badge>
            <h2 className="rr-section__title">
              From workshop surplus to creative fuel in three steps
            </h2>
            <p className="rr-section__desc">
              Designed to make material recovery effortless for busy teams and
              inspiring for builders.
            </p>
          </div>

          <div className="rr-steps-grid">
            {STEPS.map((step) => (
              <Reveal key={step.num} delay={Number(step.num) * 90}>
                <Card hoverable>
                  <span className="rr-step-card__num">{step.num}</span>
                  <h3 className="rr-step-card__title">{step.title}</h3>
                  <p className="rr-step-card__desc">{step.desc}</p>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Provide & Seek Capabilities */}
      <section id="capabilities" className="rr-section">
        <div className="rr-container">
          <div className="rr-section__head">
            <Badge variant="emerald">Dual-Capability Design</Badge>
            <h2 className="rr-section__title">
              Provide and Seek from a single unified account
            </h2>
            <p className="rr-section__desc">
              ReRoute treats Provider and Seeker as capabilities—not rigid
              account silos. Switch seamlessly as your needs change.
            </p>
          </div>

          <div className="rr-dual-grid">
            <Card padding="lg">
              <span className="rr-dual-card__icon">
                <PackagePlus size={22} />
              </span>
              <h3>When you Provide</h3>
              <p className="rr-step-card__desc">
                Turn idle inventory, fabrication offcuts, and surplus packaging
                into community value while freeing up floor space.
              </p>
              <ul className="rr-dual-card__list">
                <li className="rr-dual-card__item">
                  <CheckCircle2 size={16} className="rr-dual-card__check" />
                  Publish material specs, quantities, and pickup windows
                </li>
                <li className="rr-dual-card__item">
                  <CheckCircle2 size={16} className="rr-dual-card__check" />
                  Review incoming seeker requests in one queue
                </li>
                <li className="rr-dual-card__item">
                  <CheckCircle2 size={16} className="rr-dual-card__check" />
                  Reduce disposal costs and environmental footprint
                </li>
              </ul>
            </Card>

            <Card padding="lg">
              <span className="rr-dual-card__icon">
                <Compass size={22} />
              </span>
              <h3>When you Seek</h3>
              <p className="rr-step-card__desc">
                Source real-world materials for studio builds, student capstones,
                community workshops, and small-batch production.
              </p>
              <ul className="rr-dual-card__list">
                <li className="rr-dual-card__item">
                  <CheckCircle2 size={16} className="rr-dual-card__check" />
                  Filter surplus by material type, condition, and location
                </li>
                <li className="rr-dual-card__item">
                  <CheckCircle2 size={16} className="rr-dual-card__check" />
                  Submit claims and track approval status clearly
                </li>
                <li className="rr-dual-card__item">
                  <CheckCircle2 size={16} className="rr-dual-card__check" />
                  Build sustainably without straining project budgets
                </li>
              </ul>
            </Card>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section id="benefits" className="rr-section rr-section--alt">
        <div className="rr-container">
          <div className="rr-section__head">
            <Badge variant="emerald">Why ReRoute</Badge>
            <h2 className="rr-section__title">
              Built for circularity, clarity, and real-world reuse
            </h2>
          </div>

          <div className="rr-benefits-grid">
            {BENEFITS.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} hoverable>
                  <span className="rr-benefit__icon">
                    <Icon size={20} />
                  </span>
                  <h3 className="rr-benefit__title">{item.title}</h3>
                  <p className="rr-benefit__desc">{item.desc}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      <section id="categories" className="rr-section">
        <div className="rr-container">
          <div className="rr-section__head">
            <Badge variant="emerald">Material Categories</Badge>
            <h2 className="rr-section__title">Find usable materials for almost any project</h2>
            <p className="rr-section__desc">
              Browse reclaimed, unused, and surplus goods from independent providers.
            </p>
          </div>
          <div className="rr-category-showcase">
            {CATEGORY_SHOWCASE.map((item, index) => (
              <Reveal key={item.name} delay={index * 70}>
                <Card hoverable className="rr-category-showcase__card">
                  <div className="rr-category-showcase__media">
                    <img
                      src={item.image}
                      alt={`${item.name} reusable materials`}
                      loading="lazy"
                      onError={(event) => {
                        event.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>
                  <div className="rr-category-showcase__body">
                    <div className="rr-category-showcase__icon" aria-hidden="true">
                      {item.icon === 'TREE' && <Recycle size={20} />}
                      {item.icon === 'METAL' && <Wrench size={20} />}
                      {item.icon === 'PLASTIC' && <Sparkles size={20} />}
                      {item.icon === 'FABRIC' && <Users size={20} />}
                      {item.icon === 'ELECTRONICS' && <ShieldCheck size={20} />}
                      {item.icon === 'CONSTRUCTION' && <PackagePlus size={20} />}
                    </div>
                    <h3 className="rr-category-showcase__title">{item.name}</h3>
                    <p className="rr-category-showcase__desc">{item.description}</p>
                  </div>
                </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="rr-section rr-section--alt" id="impact">
        <div className="rr-container">
          <div className="rr-section__head">
            <Badge variant="emerald">Live Platform Impact</Badge>
            <h2 className="rr-section__title">Measured by ReRoute activity</h2>
          </div>
          <div className="rr-impact-grid" aria-live="polite">
            <Card padding="lg">
              <span className="rr-impact-card__value">
                {impact ? <AnimatedCounter value={impact.activeListings} /> : '—'}
              </span>
              <span className="rr-impact-card__label">Active listings</span>
            </Card>
            <Card padding="lg">
              <span className="rr-impact-card__value">
                {impact ? <AnimatedCounter value={impact.completedExchanges} /> : '—'}
              </span>
              <span className="rr-impact-card__label">Completed exchanges</span>
            </Card>
            <Card padding="lg">
              <span className="rr-impact-card__value">
                {impact ? <AnimatedCounter value={impact.activeMembers} /> : '—'}
              </span>
              <span className="rr-impact-card__label">Active members</span>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="rr-cta">
        <div className="rr-container">
          <div className="rr-cta__box">
            <div>
              <h2 className="rr-cta__title">
                Ready to route surplus into something new?
              </h2>
              <p className="rr-cta__desc">
                Explore the ReRoute application shell or create an account to
                prepare for live marketplace listings.
              </p>
            </div>
            <div className="rr-cta__actions">
              <Button
                variant="secondary"
                size="lg"
                onClick={handleStartSharing}
                className="rr-cta__btn-light"
                rightIcon={<ArrowRight size={17} />}
              >
                Get Started
              </Button>
              <Button
                variant="ghost"
                size="lg"
                to="/login"
                style={{ color: '#ffffff', border: '1px solid rgba(255,255,255,0.3)' }}
              >
                Sign in
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
