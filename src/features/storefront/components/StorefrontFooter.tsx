import { ArrowUpRight, Headphones, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';

const companyLinks = [
  { label: 'About us', href: 'https://desstrongmotors.com/about-us/' },
  { label: 'Frequently asked questions', href: 'https://desstrongmotors.com/faq/' },
  { label: 'Contact us', href: 'https://desstrongmotors.com/contact-us/' },
  { label: 'Find a branch', href: 'https://desstrongmotors.com/locator/' },
]

export default function StorefrontFooter() {
    return (
        <footer className="bg-[#10254c] text-white">
        <div className="border-b border-[#d9e6f2] bg-white text-[#10254c]">
          <div className="mx-auto grid max-w-7xl gap-4 px-4 py-5 text-sm font-semibold sm:grid-cols-3 sm:px-8">
            <a href="https://desstrongmotors.com/contact-us/" className="inline-flex items-center gap-2 hover:underline"><Headphones aria-hidden="true" className="size-5 text-[#315c91]" /> Help center</a>
            <a href="https://desstrongmotors.com/locator/" className="inline-flex items-center gap-2 hover:underline"><MapPin aria-hidden="true" className="size-5 text-[#315c91]" /> Find our nearest store</a>
            <a href="https://desstrongmotors.com/service-center/" className="inline-flex items-center gap-2 hover:underline"><ShieldCheck aria-hidden="true" className="size-5 text-[#315c91]" /> Service and support</a>
          </div>
        </div>
        <div className="mx-auto grid max-w-7xl gap-9 px-4 py-10 text-sm sm:grid-cols-3 sm:px-8">
          <section aria-labelledby="footer-social">
            <h2 id="footer-social" className="font-bold">Connect with us</h2>
            <ul className="mt-3 space-y-2 text-slate-200">
              <li><a href="https://www.facebook.com/desstrongmotors/" className="hover:underline">Facebook <ArrowUpRight aria-hidden="true" className="inline size-3" /></a></li>
              <li><a href="https://www.instagram.com/desstrongmotors_/" className="hover:underline">Instagram <ArrowUpRight aria-hidden="true" className="inline size-3" /></a></li>
              <li><a href="https://www.tiktok.com/@desstrongmotors" className="hover:underline">TikTok <ArrowUpRight aria-hidden="true" className="inline size-3" /></a></li>
            </ul>
          </section>
          <section aria-labelledby="footer-contact">
            <h2 id="footer-contact" className="font-bold">Contact information</h2>
            <address className="mt-3 space-y-2 not-italic text-slate-200">
              <p className="flex gap-2"><MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" /> Alano Corner Jamisola St., Pagadian City</p>
              <p><a href="tel:+639701929564" className="inline-flex items-center gap-2 hover:underline"><Phone aria-hidden="true" className="size-4" /> (+63) 970 192 9564</a></p>
              <p><a href="mailto:info@desstrongmotors.com" className="inline-flex items-center gap-2 hover:underline"><Mail aria-hidden="true" className="size-4" /> info@desstrongmotors.com</a></p>
            </address>
          </section>
          <section aria-labelledby="footer-information">
            <h2 id="footer-information" className="font-bold">Information</h2>
            <ul className="mt-3 space-y-2 text-slate-200">
              {companyLinks.map(({ label, href }) => <li key={href}><a href={href} className="hover:underline">{label}</a></li>)}
            </ul>
          </section>
        </div>
        <div className="bg-[#d73128] px-4 py-3 text-center text-xs font-semibold">© 2026 DES Strong Motors, Inc.</div>
      </footer>
    );
}