'use client';

import { useState } from 'react';
import { useAppStore } from '@/stores/useAppStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Shield, Sparkles, CheckCircle2, ArrowRight, Loader2, Briefcase } from 'lucide-react';

const SECURITY_SUBS = ['residential', 'commercial', 'event', 'personal', 'construction', 'overnight', 'retail', 'corporate'];
const HOUSEKEEPING_SUBS = ['deep_cleaning', 'regular_cleaning', 'move_in_out', 'office_cleaning', 'cooking', 'organization', 'laundry', 'post_construction', 'elderly_care'];
const SKILL_OPTIONS: Record<string, string[]> = {
  security_guard: ['CCTV Monitoring', 'Access Control', 'Patrol', 'Emergency Response', 'Conflict Resolution', 'Report Writing', 'VIP Protection', 'Crowd Management', 'Surveillance', 'Armed Security', 'Loss Prevention', 'Threat Assessment', 'Incident Reporting'],
  housekeeping: ['Deep Cleaning', 'Sanitization', 'Organizing', 'Laundry', 'Kitchen Cleaning', 'Bathroom Cleaning', 'Window Cleaning', 'Floor Care', 'Carpet Cleaning', 'Cooking', 'Childcare', 'Elderly Care', 'Ironing', 'Decluttering'],
};
const LANG_OPTIONS = ['English', 'Spanish', 'Hindi', 'Mandarin', 'French', 'Arabic', 'Portuguese', 'Russian', 'Japanese', 'Urdu', 'Punjabi', 'Cantonese', 'Yoruba', 'Igbo', 'Ukrainian'];

export default function BecomeProviderPage() {
  const { user, setAuthModalOpen, navigate, setUser } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState(1);

  // Form fields
  const [category, setCategory] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [bio, setBio] = useState('');
  const [experience, setExperience] = useState('');
  const [hourlyRate, setHourlyRate] = useState('');
  const [location, setLocation] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [subCategories, setSubCategories] = useState<string[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const [languages, setLanguages] = useState<string[]>(['English']);
  const [responseTime, setResponseTime] = useState('1 hour');
  const [emergencyAvailable, setEmergencyAvailable] = useState(false);

  if (!user) {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16 text-center">
        <Briefcase className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
        <h2 className="text-xl font-semibold mb-2">Join as a Service Provider</h2>
        <p className="text-muted-foreground mb-4">Create an account to start offering your services and earning money.</p>
        <Button onClick={() => setAuthModalOpen('register')} className="bg-emerald-600 hover:bg-emerald-700">Create Account</Button>
      </div>
    );
  }

  if (user.role !== 'provider') {
    return (
      <div className="mx-auto max-w-3xl px-4 sm:px-6 py-16 text-center">
        <Shield className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
        <h2 className="text-xl font-semibold mb-2">Switch to Provider Account</h2>
        <p className="text-muted-foreground mb-6">Your current account is a client account. Please sign up with a provider account to list services.</p>
        <Button onClick={() => { setUser(null); setAuthModalOpen('register'); }} className="bg-emerald-600 hover:bg-emerald-700">
          Sign Up as Provider
        </Button>
      </div>
    );
  }

  const toggleSub = (sub: string) => {
    setSubCategories((prev) => prev.includes(sub) ? prev.filter((s) => s !== sub) : [...prev, sub]);
  };
  const toggleSkill = (skill: string) => {
    setSkills((prev) => prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]);
  };
  const toggleLang = (lang: string) => {
    setLanguages((prev) => prev.includes(lang) ? prev.filter((l) => l !== lang) : [...prev, lang]);
  };

  const handleSubmit = async () => {
    if (!category || !businessName || !experience || !hourlyRate || !location || !city) {
      setError('Please fill all required fields');
      return;
    }
    setLoading(true); setError('');
    try {
      const res = await fetch('/api/providers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id, businessName, category, subCategories, bio,
          experience, hourlyRate, location, address, city, state,
          skills, languages, responseTime, emergencyAvailable,
        }),
      });
      const data = await res.json();
      if (data.error) { setError(data.error); return; }
      navigate('dashboard');
    } catch { setError('Failed to create profile. Please try again.'); }
    finally { setLoading(false); }
  };

  const subs = category === 'security_guard' ? SECURITY_SUBS : category === 'housekeeping' ? HOUSEKEEPING_SUBS : [];
  const skillOpts = category ? SKILL_OPTIONS[category] || [] : [];

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold">Become a Service Provider</h1>
        <p className="text-muted-foreground mt-1">Set up your professional profile to start receiving booking requests.</p>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-2 mb-8">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-semibold shrink-0 transition-colors ${s <= step ? 'bg-emerald-600 text-white' : 'bg-muted text-muted-foreground'}`}>
              {s < step ? <CheckCircle2 className="h-4 w-4" /> : s}
            </div>
            {s < 3 && <div className={`h-0.5 flex-1 transition-colors ${s < step ? 'bg-emerald-600' : 'bg-muted'}`} />}
          </div>
        ))}
      </div>

      {/* Step 1: Category & Business */}
      {step === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>What services do you offer?</CardTitle>
            <CardDescription>Select your primary service category and provide your business details.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={() => setCategory('security_guard')}
                className={`p-6 rounded-xl border-2 text-center transition-all hover:shadow-md ${category === 'security_guard' ? 'border-emerald-600 bg-emerald-50' : 'border-muted hover:border-emerald-300'}`}
              >
                <Shield className={`h-10 w-10 mx-auto mb-3 ${category === 'security_guard' ? 'text-emerald-600' : 'text-muted-foreground'}`} />
                <h3 className="font-semibold">Security Guard</h3>
                <p className="text-sm text-muted-foreground mt-1">Residential, Commercial, Events & more</p>
              </button>
              <button
                onClick={() => setCategory('housekeeping')}
                className={`p-6 rounded-xl border-2 text-center transition-all hover:shadow-md ${category === 'housekeeping' ? 'border-emerald-600 bg-emerald-50' : 'border-muted hover:border-emerald-300'}`}
              >
                <Sparkles className={`h-10 w-10 mx-auto mb-3 ${category === 'housekeeping' ? 'text-emerald-600' : 'text-muted-foreground'}`} />
                <h3 className="font-semibold">Housekeeping Staff</h3>
                <p className="text-sm text-muted-foreground mt-1">Cleaning, Cooking, Organization & more</p>
              </button>
            </div>

            {category && (
              <>
                <div className="space-y-2">
                  <Label>Business Name *</Label>
                  <Input placeholder="e.g. Shield Security Services" value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Sub-Categories</Label>
                  <div className="flex flex-wrap gap-2">
                    {subs.map((sub) => (
                      <Badge
                        key={sub}
                        variant={subCategories.includes(sub) ? 'default' : 'outline'}
                        className={`cursor-pointer transition-colors ${subCategories.includes(sub) ? 'bg-emerald-600 hover:bg-emerald-700' : 'hover:bg-emerald-50 hover:border-emerald-300'}`}
                        onClick={() => toggleSub(sub)}
                      >
                        {sub.replace(/_/g, ' ')}
                      </Badge>
                    ))}
                  </div>
                </div>
                <Button onClick={() => setStep(2)} disabled={!category || !businessName} className="bg-emerald-600 hover:bg-emerald-700">
                  Continue <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Step 2: Details */}
      {step === 2 && (
        <Card>
          <CardHeader>
            <CardTitle>Tell us about yourself</CardTitle>
            <CardDescription>Share your experience, skills, and other details to attract clients.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label>Bio / Description</Label>
              <Textarea placeholder="Describe your experience, what makes you unique, and what clients can expect..." value={bio} onChange={(e) => setBio(e.target.value)} rows={4} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Years of Experience *</Label>
                <Input type="number" min="0" placeholder="5" value={experience} onChange={(e) => setExperience(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Hourly Rate ($) *</Label>
                <Input type="number" min="0" step="0.01" placeholder="35" value={hourlyRate} onChange={(e) => setHourlyRate(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Average Response Time</Label>
              <Select value={responseTime} onValueChange={setResponseTime}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="15 minutes">Within 15 minutes</SelectItem>
                  <SelectItem value="30 minutes">Within 30 minutes</SelectItem>
                  <SelectItem value="1 hour">Within 1 hour</SelectItem>
                  <SelectItem value="2 hours">Within 2 hours</SelectItem>
                  <SelectItem value="4 hours">Within 4 hours</SelectItem>
                  <SelectItem value="1 day">Within 1 day</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-3">
              <Checkbox id="emergency" checked={emergencyAvailable} onCheckedChange={(checked) => setEmergencyAvailable(checked === true)} />
              <Label htmlFor="emergency" className="cursor-pointer">Available for emergency / last-minute requests</Label>
            </div>

            <div className="space-y-2">
              <Label>Skills & Expertise</Label>
              <div className="flex flex-wrap gap-2">
                {skillOpts.map((skill) => (
                  <Badge
                    key={skill}
                    variant={skills.includes(skill) ? 'default' : 'outline'}
                    className={`cursor-pointer transition-colors ${skills.includes(skill) ? 'bg-emerald-600 hover:bg-emerald-700' : 'hover:bg-emerald-50 hover:border-emerald-300'}`}
                    onClick={() => toggleSkill(skill)}
                  >
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Languages</Label>
              <div className="flex flex-wrap gap-2">
                {LANG_OPTIONS.map((lang) => (
                  <Badge
                    key={lang}
                    variant={languages.includes(lang) ? 'default' : 'outline'}
                    className={`cursor-pointer transition-colors ${languages.includes(lang) ? 'bg-emerald-600 hover:bg-emerald-700' : 'hover:bg-emerald-50 hover:border-emerald-300'}`}
                    onClick={() => toggleLang(lang)}
                  >
                    {lang}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
              <Button onClick={() => setStep(3)} disabled={!experience || !hourlyRate} className="bg-emerald-600 hover:bg-emerald-700">
                Continue <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Location & Submit */}
      {step === 3 && (
        <Card>
          <CardHeader>
            <CardTitle>Where are you located?</CardTitle>
            <CardDescription>Enter your service area so clients can find you.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label>Area / Neighborhood *</Label>
              <Input placeholder="e.g. Downtown, Midtown" value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Street Address</Label>
              <Input placeholder="123 Main Street" value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>City *</Label>
                <Input placeholder="New York" value={city} onChange={(e) => setCity(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>State</Label>
                <Input placeholder="NY" value={state} onChange={(e) => setState(e.target.value)} />
              </div>
            </div>

            {/* Summary */}
            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <h4 className="font-semibold text-sm">Profile Summary</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-muted-foreground">Category:</span>
                <span>{category === 'security_guard' ? 'Security Guard' : 'Housekeeping'}</span>
                <span className="text-muted-foreground">Business:</span>
                <span>{businessName}</span>
                <span className="text-muted-foreground">Experience:</span>
                <span>{experience} years</span>
                <span className="text-muted-foreground">Rate:</span>
                <span>${hourlyRate}/hr</span>
                <span className="text-muted-foreground">Location:</span>
                <span>{city}{state ? `, ${state}` : ''}</span>
                <span className="text-muted-foreground">Skills:</span>
                <span>{skills.length} selected</span>
              </div>
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(2)}>Back</Button>
              <Button onClick={handleSubmit} disabled={loading || !location || !city} className="bg-emerald-600 hover:bg-emerald-700">
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {loading ? 'Creating Profile...' : 'Create Provider Profile'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}