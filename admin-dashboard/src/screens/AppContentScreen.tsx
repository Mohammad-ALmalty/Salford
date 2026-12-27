import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { Button, Card, Checkbox, Input, MediaInput } from '../components/common/UI';
import { AppConfig } from '../types';
import { apiService } from '../services/apiService';
import { errorMessage } from '../api/client';

const Group = ({ title, hint, children }: { title: string, hint?: string, children: React.ReactNode }) => (
  <Card className="p-8 space-y-5 text-left">
    <div>
      <h2 className="text-lg font-bold text-[#0F172A]">{title}</h2>
      {hint && <p className="text-sm text-[#64748B]">{hint}</p>}
    </div>
    {children}
  </Card>
);

const Grid = ({ children }: { children: React.ReactNode }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">{children}</div>
);

const ColorInput = ({ label, value, onChange }: { label: string, value: string, onChange: (v: string) => void }) => (
  <div className="flex items-end gap-3">
    <input type="color" aria-label={`${label} picker`} value={value} onChange={e => onChange(e.target.value.toUpperCase())} className="w-11 h-11 rounded-lg border border-[#E2E8F0] cursor-pointer" />
    <Input label={label} value={value} pattern="#[0-9A-Fa-f]{6}" title="#RRGGBB" onChange={(e: any) => onChange(e.target.value)} />
  </div>
);

export const AppContentScreen: React.FC = () => {
  const [config, setConfig] = useState<AppConfig | null>(null);
  const [saved, setSaved] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    setError('');
    apiService.getConfig()
      .then(data => { setConfig(data); setSaved(JSON.stringify(data)); })
      .catch(err => setError(errorMessage(err)));
  };
  useEffect(load, []);

  if (!config) {
    return error
      ? <div className="space-y-4"><p className="text-rose-600">{error}</p><Button onClick={load}>Try again</Button></div>
      : <p className="text-[#64748B]">Loading app content…</p>;
  }

  const dirty = JSON.stringify(config) !== saved;

  const set = <K extends keyof AppConfig>(group: K, changes: Partial<AppConfig[K]>) =>
    setConfig({ ...config, [group]: { ...config[group], ...changes } });

  /** حقل نصي مرتبط بمفتاح داخل المجموعة */
  const text = <K extends keyof AppConfig>(group: K, key: keyof AppConfig[K] & string, label: string) => (
    <Input label={label} value={config[group][key]} onChange={(e: any) => set(group, { [key]: e.target.value } as any)} />
  );

  const setSlides = (onboarding: AppConfig['onboarding']) => setConfig({ ...config, onboarding });
  const setSlide = (index: number, changes: Partial<AppConfig['onboarding'][number]>) =>
    setSlides(config.onboarding.map((s, i) => (i === index ? { ...s, ...changes } : s)));
  const moveSlide = (index: number, step: number) => {
    const next = [...config.onboarding];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    setSlides(next);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    try {
      const data = await apiService.saveConfig(config);
      setConfig(data);
      setSaved(JSON.stringify(data));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="max-w-4xl mx-auto space-y-6">
      <div className="sticky -top-10 z-10 bg-[#F8FAFC] py-4 flex items-center justify-between gap-4">
        <div className="text-left">
          <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">App Content</h1>
          <p className="text-[#64748B]">Saved changes appear in open apps right away.</p>
        </div>
        <div className="flex items-center gap-3">
          <span role="status" className={`text-sm ${error ? 'text-rose-600' : 'text-[#64748B]'}`}>
            {error || (dirty ? 'Unsaved changes' : 'All changes saved')}
          </span>
          <Button variant="secondary" disabled={!dirty || saving} onClick={() => setConfig(JSON.parse(saved))}>Discard</Button>
          <Button type="submit" disabled={!dirty || saving}>{saving ? 'Saving…' : 'Save'}</Button>
        </div>
      </div>

      <Group title="Brand and splash screen" hint="Leave the logo empty to use the original Salford artwork.">
        <Grid>
          {text('brand', 'name', 'App name')}
          {text('brand', 'tagline', 'Tagline')}
          <MediaInput label="Logo" value={config.brand.logo} onChange={logo => set('brand', { logo })} />
          <Input label="Splash duration (ms)" type="number" min="0" max="10000" step="100" value={config.splash.durationMs} onChange={(e: any) => set('splash', { durationMs: Number(e.target.value) })} />
        </Grid>
      </Group>

      <Group title="Colors">
        <Grid>
          <ColorInput label="Primary" value={config.colors.primary} onChange={primary => set('colors', { primary })} />
          <ColorInput label="Dark" value={config.colors.primaryDark} onChange={primaryDark => set('colors', { primaryDark })} />
          <ColorInput label="Accent" value={config.colors.accent} onChange={accent => set('colors', { accent })} />
          <ColorInput label="Background" value={config.colors.background} onChange={background => set('colors', { background })} />
        </Grid>
      </Group>

      <Group title="Welcome and onboarding" hint="The first slide is the welcome screen. Slides with a button label show a button instead of Skip and Next.">
        {config.onboarding.map((slide, index) => (
          <div key={index} className="border-t border-slate-100 pt-5 space-y-4">
            <div className="flex items-center gap-1">
              <h3 className="font-semibold text-[#0F172A] mr-auto">Slide {index + 1}</h3>
              <Button variant="ghost" className="p-2" ariaLabel="Move slide up" disabled={index === 0} onClick={() => moveSlide(index, -1)}><ArrowUp className="w-4 h-4" /></Button>
              <Button variant="ghost" className="p-2" ariaLabel="Move slide down" disabled={index === config.onboarding.length - 1} onClick={() => moveSlide(index, 1)}><ArrowDown className="w-4 h-4" /></Button>
              <Button variant="ghost" className="p-2 text-rose-500" ariaLabel="Delete slide" disabled={config.onboarding.length === 1} onClick={() => setSlides(config.onboarding.filter((_, i) => i !== index))}><Trash2 className="w-4 h-4" /></Button>
            </div>
            <Grid>
              <Input label="Title" value={slide.title} onChange={(e: any) => setSlide(index, { title: e.target.value })} />
              <Input label="Highlight" value={slide.highlight} onChange={(e: any) => setSlide(index, { highlight: e.target.value })} />
              <Input label="Subtitle" value={slide.subtitle} onChange={(e: any) => setSlide(index, { subtitle: e.target.value })} />
              <Input label="Button label" value={slide.buttonLabel} onChange={(e: any) => setSlide(index, { buttonLabel: e.target.value })} />
              <MediaInput label="Image" value={slide.image} onChange={image => setSlide(index, { image })} />
            </Grid>
          </div>
        ))}
        <Button variant="secondary" onClick={() => setSlides([...config.onboarding, { title: '', highlight: '', subtitle: '', image: 'local:onboarding1', buttonLabel: '' }])}>
          <Plus className="w-4 h-4" /> Add Slide
        </Button>
      </Group>

      <Group title="Login and sign up">
        <Grid>
          {text('auth', 'loginTitle', 'Login title')}
          {text('auth', 'loginSubtitle', 'Login subtitle')}
          {text('auth', 'signupTitle', 'Sign up title')}
          {text('auth', 'signupSubtitle', 'Sign up subtitle')}
          <Checkbox label="Show Google sign in" checked={config.auth.showGoogle} onChange={showGoogle => set('auth', { showGoogle })} />
          <Checkbox label="Show Apple sign in" checked={config.auth.showApple} onChange={showApple => set('auth', { showApple })} />
        </Grid>
      </Group>

      <Group title="Home screen" hint="Choose the courses in each section from the course form. With none chosen, sections fill automatically.">
        <Grid>
          {text('home', 'greeting', 'Greeting')}
          {text('home', 'searchPlaceholder', 'Search placeholder')}
          {text('home', 'heroLight', 'Headline, first line')}
          {text('home', 'heroBold', 'Headline, second line')}
          {text('home', 'trendingTitle', 'Trending title')}
          {text('home', 'popularTitle', 'Popular title')}
          <Checkbox label="Show Trending section" checked={config.home.showTrending} onChange={showTrending => set('home', { showTrending })} />
          <Checkbox label="Show Popular section" checked={config.home.showPopular} onChange={showPopular => set('home', { showPopular })} />
          <Input label="Courses per section" type="number" min="1" max="50" value={config.home.sectionLimit} onChange={(e: any) => set('home', { sectionLimit: Number(e.target.value) })} />
        </Grid>
      </Group>

      <Group title="Subscription plans screen" hint="Plans and prices are set on each course.">
        <Grid>
          {text('subscription', 'screenTitle', 'Screen title')}
          {text('subscription', 'buttonLabel', 'Button label')}
          {text('subscription', 'heading', 'Heading')}
        </Grid>
      </Group>

      <Group title="Payment screen">
        <Grid>
          {text('payment', 'screenTitle', 'Screen title')}
          {text('payment', 'title', 'Heading')}
          {text('payment', 'subtitle', 'Subtitle')}
          {text('payment', 'buttonLabel', 'Button label')}
          {text('payment', 'successMessage', 'Success message')}
          {text('payment', 'successButton', 'Success button')}
        </Grid>
        <div className="flex flex-wrap gap-8">
          {config.payment.methods.map((method, index) => (
            <Checkbox
              key={method.id}
              label={method.label}
              checked={method.enabled}
              onChange={enabled => set('payment', { methods: config.payment.methods.map((m, i) => (i === index ? { ...m, enabled } : m)) })}
            />
          ))}
        </div>
      </Group>
    </form>
  );
};
