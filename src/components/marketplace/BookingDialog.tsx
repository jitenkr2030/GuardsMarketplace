'use client';

import { useState } from 'react';
import { useAppStore, ServiceData } from '@/stores/useAppStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { CalendarIcon, Clock, DollarSign, MapPin } from 'lucide-react';
import { format } from 'date-fns';

interface BookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  service?: ServiceData;
  providerId: string;
  providerName: string;
  providerRate: number;
  priceUnit: string;
}

export default function BookingDialog({
  open, onOpenChange, service, providerId, providerName, providerRate, priceUnit,
}: BookingDialogProps) {
  const { user, setAuthModalOpen, navigate } = useAppStore();
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const calculateTotal = () => {
    if (priceUnit === 'per_service') return service?.basePrice || providerRate;
    const hours = date ? Math.max(1, Math.ceil((new Date(`${format(date, 'yyyy-MM-dd')}T${endTime}`).getTime() - new Date(`${format(date, 'yyyy-MM-dd')}T${startTime}`).getTime()) / 3600000)) : 8;
    return (service?.basePrice || providerRate) * hours;
  };

  const handleSubmit = async () => {
    if (!user) { setAuthModalOpen('login'); return; }
    if (!date || !address || !city) { setError('Please fill all required fields'); return; }

    setLoading(true); setError('');
    try {
      const svcId = service?.id || '';
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId: svcId,
          seekerId: user.id,
          providerId,
          startDate: `${format(date, 'yyyy-MM-dd')}T${startTime}:00`,
          endDate: `${format(date, 'yyyy-MM-dd')}T${endTime}:00`,
          address, city, notes,
          totalAmount: calculateTotal(),
        }),
      });
      const data = await res.json();
      if (data.error) { setError(data.error); return; }
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onOpenChange(false);
        navigate('bookings');
      }, 2000);
    } catch { setError('Booking failed. Please try again.'); }
    finally { setLoading(false); }
  };

  if (success) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <div className="text-center py-8">
            <div className="mx-auto h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
              <CalendarIcon className="h-8 w-8 text-emerald-600" />
            </div>
            <h3 className="text-lg font-semibold mb-1">Booking Requested!</h3>
            <p className="text-sm text-muted-foreground">Your booking has been sent to {providerName}. You&apos;ll be notified when they respond.</p>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Book Service</DialogTitle>
          <DialogDescription>
            {service ? service.title : `Service by ${providerName}`}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {service && (
            <div className="bg-muted/50 rounded-lg p-3">
              <p className="font-medium text-sm">{service.title}</p>
              {service.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{service.description}</p>}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2 sm:col-span-2">
              <Label>Select Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" className="w-full justify-start text-left font-normal">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, 'PPP') : 'Pick a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={date} onSelect={setDate} disabled={{ before: new Date() }} />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label>Start Time *</Label>
              <Input type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>End Time *</Label>
              <Input type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Service Address *</Label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input className="pl-9" placeholder="123 Main Street" value={address} onChange={(e) => setAddress(e.target.value)} />
            </div>
          </div>

          <div className="space-y-2">
            <Label>City *</Label>
            <Input placeholder="New York" value={city} onChange={(e) => setCity(e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label>Notes (optional)</Label>
            <Textarea placeholder="Any special requirements or instructions..." value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />
          </div>

          {/* Price Summary */}
          <div className="bg-emerald-50 rounded-lg p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" /> {priceUnit === 'per_service' ? 'Service Fee' : `Rate (${priceUnit})`}
              </span>
              <span className="font-medium">${(service?.basePrice || providerRate).toFixed(2)}</span>
            </div>
            {priceUnit !== 'per_service' && (
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Estimated Hours</span>
                <span className="font-medium">
                  {date
                    ? Math.max(1, Math.ceil(
                        (new Date(`${format(date, 'yyyy-MM-dd')}T${endTime}`).getTime() -
                         new Date(`${format(date, 'yyyy-MM-dd')}T${startTime}`).getTime()) / 3600000
                      ))
                    : '8'}
                </span>
              </div>
            )}
            <div className="border-t border-emerald-200 pt-2 flex justify-between">
              <span className="font-semibold">Estimated Total</span>
              <span className="font-bold text-emerald-700 text-lg">${calculateTotal().toFixed(2)}</span>
            </div>
          </div>

          {error && <p className="text-sm text-red-500">{error}</p>}

          <Button onClick={handleSubmit} disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-700">
            {loading ? 'Submitting...' : 'Confirm Booking'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}