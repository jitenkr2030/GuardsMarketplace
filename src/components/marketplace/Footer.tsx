'use client';

import { Shield, Mail, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t bg-muted/30 mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-bold text-lg">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <Shield className="h-5 w-5" />
              </div>
              StaffGuard
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              The trusted marketplace for connecting businesses and homeowners with professional security guards and housekeeping staff.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-3">Quick Links</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><button className="hover:text-foreground transition-colors">Find Security Guards</button></li>
              <li><button className="hover:text-foreground transition-colors">Find Housekeeping Staff</button></li>
              <li><button className="hover:text-foreground transition-colors">Become a Provider</button></li>
              <li><button className="hover:text-foreground transition-colors">How It Works</button></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-semibold mb-3">Support</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li><button className="hover:text-foreground transition-colors">Help Center</button></li>
              <li><button className="hover:text-foreground transition-colors">Safety Guidelines</button></li>
              <li><button className="hover:text-foreground transition-colors">Terms of Service</button></li>
              <li><button className="hover:text-foreground transition-colors">Privacy Policy</button></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold mb-3">Contact Us</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li className="flex items-center gap-2"><Mail className="h-4 w-4" /> support@staffguard.com</li>
              <li className="flex items-center gap-2"><Phone className="h-4 w-4" /> +1 (555) 123-4567</li>
              <li className="flex items-center gap-2"><MapPin className="h-4 w-4" /> New York, NY 10001</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">&copy; 2026 StaffGuard Marketplace. All rights reserved.</p>
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <button className="hover:text-foreground transition-colors">Terms</button>
            <button className="hover:text-foreground transition-colors">Privacy</button>
            <button className="hover:text-foreground transition-colors">Cookies</button>
          </div>
        </div>
      </div>
    </footer>
  );
}