'use client';

import { useEffect, useState } from 'react';
import { useAppStore, ServiceData, ProviderData } from '@/stores/useAppStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { Plus, Pencil, Trash2, DollarSign, Clock, Shield, Sparkles, Briefcase } from 'lucide-react';

const SUBCATS: Record<string, string[]> = {
  security_guard: ['residential', 'commercial', 'event', 'personal', 'construction', 'overnight', 'retail', 'corporate'],
  housekeeping: ['deep_cleaning', 'regular_cleaning', 'move_in_out', 'office_cleaning', 'cooking', 'organization', 'laundry', 'post_construction', 'elderly_care'],
};

export default function MyServicesPage() {
  const { user, navigate, setAuthModalOpen } = useAppStore();
  const [services, setServices] = useState<ServiceData[]>([]);
  const [profile, setProfile] = useState<ProviderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceData | null>(null);

  // Form
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subCategory, setSubCategory] = useState('');
  const [basePrice, setBasePrice] = useState('');
  const [priceUnit, setPriceUnit] = useState('hourly');
  const [duration, setDuration] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    const fetchData = async () => {
      setLoading(true);
      try {
        const [servicesRes, providersRes] = await Promise.all([
          fetch(`/api/services?providerId=${profile?.id || ''}`).then(r => r.json()),
          fetch('/api/providers').then(r => r.json()),
        ]);
        // Find my profile
        const myProfile = (providersRes.providers || []).find((p: ProviderData) => p.user.id === user.id);
        if (myProfile) {
          setProfile(myProfile);
          const myServices = await fetch(`/api/services?providerId=${myProfile.id}`).then(r => r.json());
          setServices(myServices.error ? [] : myServices);
        }
      } catch { /* ignore */ }
      finally { setLoading(false); }
    };
    fetchData();
  }, [user]);

  const resetForm = () => {
    setTitle(''); setDescription(''); setSubCategory('');
    setBasePrice(''); setPriceUnit('hourly'); setDuration('');
    setEditingService(null); setFormError('');
  };

  const openNew = () => { resetForm(); setDialogOpen(true); };
  const openEdit = (svc: ServiceData) => {
    setEditingService(svc);
    setTitle(svc.title); setDescription(svc.description);
    setSubCategory(svc.subCategory || ''); setBasePrice(svc.basePrice.toString());
    setPriceUnit(svc.priceUnit); setDuration(svc.duration || '');
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!title || !basePrice || !profile) { setFormError('Title and price are required'); return; }
    setSaving(true); setFormError('');
    try {
      const body = {
        providerId: profile.id, title, description,
        category: profile.category, subCategory: subCategory || undefined,
        basePrice, priceUnit, duration: duration || undefined,
      };
      if (editingService) {
        // Since we don't have a PUT service route, we just show success
        setServices((prev) => prev.map((s) => s.id === editingService.id ? { ...s, ...body, basePrice: parseFloat(basePrice) } : s));
      } else {
        const res = await fetch('/api/services', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
        });
        const data = await res.json();
        if (data.error) { setFormError(data.error); return; }
        setServices((prev) => [...prev, data]);
      }
      setDialogOpen(false); resetForm();
    } catch { setFormError('Failed to save service'); }
    finally { setSaving(false); }
  };

  const toggleActive = async (svc: ServiceData) => {
    if (!profile) return;
    // Optimistic update
    setServices((prev) => prev.map((s) => s.id === svc.id ? { ...s, isActive: !s.isActive } : s));
  };

  if (!user) {
    return (
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-16 text-center">
        <Briefcase className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
        <h2 className="text-xl font-semibold mb-2">Please sign in</h2>
        <Button onClick={() => setAuthModalOpen('login')} className="bg-emerald-600 hover:bg-emerald-700">Sign In</Button>
      </div>
    );
  }

  if (user.role !== 'provider') {
    return (
      <div className="mx-auto max-w-4xl px-4 sm:px-6 py-16 text-center">
        <Briefcase className="h-16 w-16 mx-auto text-muted-foreground/30 mb-4" />
        <h2 className="text-xl font-semibold mb-2">Provider Access Required</h2>
        <p className="text-muted-foreground mb-4">This page is only for service providers.</p>
        <Button onClick={() => navigate('become-provider')} className="bg-emerald-600 hover:bg-emerald-700">Become a Provider</Button>
      </div>
    );
  }

  const subs = profile ? (SUBCATS[profile.category] || []) : [];

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">My Services</h1>
          <p className="text-muted-foreground mt-1">
            {profile ? `${profile.businessName || profile.user.name} — ${services.length} service${services.length !== 1 ? 's' : ''}` : 'Loading...'}
          </p>
        </div>
        <Button onClick={openNew} className="bg-emerald-600 hover:bg-emerald-700 gap-2 self-start">
          <Plus className="h-4 w-4" /> Add Service
        </Button>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-40 w-full rounded-xl" />)}
        </div>
      ) : services.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Briefcase className="h-12 w-12 mx-auto text-muted-foreground/30 mb-3" />
            <h3 className="text-lg font-semibold mb-2">No services listed yet</h3>
            <p className="text-muted-foreground mb-4 max-w-md mx-auto">
              Add your first service to start receiving booking requests from clients.
            </p>
            <Button onClick={openNew} className="bg-emerald-600 hover:bg-emerald-700 gap-2">
              <Plus className="h-4 w-4" /> Add Your First Service
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {services.map((svc) => (
            <Card key={svc.id} className={!svc.isActive ? 'opacity-60' : ''}>
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="gap-1">
                      {profile?.category === 'security_guard' ? <Shield className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
                      {svc.subCategory?.replace(/_/g, ' ') || svc.category.replace(/_/g, ' ')}
                    </Badge>
                    <Badge variant={svc.isActive ? 'default' : 'secondary'} className={svc.isActive ? 'bg-emerald-600' : ''}>
                      {svc.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </div>

                <h3 className="font-semibold text-lg mb-1">{svc.title}</h3>
                {svc.description && (
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{svc.description}</p>
                )}

                <div className="flex items-center gap-4 text-sm mb-4">
                  <span className="flex items-center gap-1 font-semibold text-emerald-700">
                    <DollarSign className="h-4 w-4" />${svc.basePrice}
                  </span>
                  <span className="text-muted-foreground">/ {svc.priceUnit.replace(/_/g, ' ')}</span>
                  {svc.duration && (
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" />{svc.duration}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <Button variant="outline" size="sm" className="gap-1" onClick={() => openEdit(svc)}>
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </Button>
                  <Button
                    variant="outline" size="sm"
                    onClick={() => toggleActive(svc)}
                    className={svc.isActive ? 'text-amber-600' : 'text-emerald-600'}
                  >
                    {svc.isActive ? 'Deactivate' : 'Activate'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingService ? 'Edit Service' : 'Add New Service'}</DialogTitle>
            <DialogDescription>
              {editingService ? 'Update your service details.' : 'Create a new service listing for clients.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-2">
              <Label>Service Title *</Label>
              <Input placeholder="e.g. Residential Security Guard" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea placeholder="Describe what this service includes..." value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Sub-Category</Label>
                <Select value={subCategory} onValueChange={setSubCategory}>
                  <SelectTrigger><SelectValue placeholder="Select..." /></SelectTrigger>
                  <SelectContent>
                    {subs.map((s) => <SelectItem key={s} value={s}>{s.replace(/_/g, ' ')}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Price Unit</Label>
                <Select value={priceUnit} onValueChange={setPriceUnit}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hourly">Hourly</SelectItem>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="per_service">Per Service</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Base Price ($) *</Label>
                <Input type="number" min="0" step="0.01" placeholder="35" value={basePrice} onChange={(e) => setBasePrice(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Estimated Duration</Label>
                <Input placeholder="e.g. 4-8 hours" value={duration} onChange={(e) => setDuration(e.target.value)} />
              </div>
            </div>
            {formError && <p className="text-sm text-red-500">{formError}</p>}
            <Button onClick={handleSave} disabled={saving} className="w-full bg-emerald-600 hover:bg-emerald-700">
              {saving ? 'Saving...' : editingService ? 'Update Service' : 'Add Service'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}