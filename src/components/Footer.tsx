import { Logo } from "./Logo";

const columns = [
  {
    title: "Company",
    items: [
      ["House Rules", "/#about"],
      ["Cancellation Policy", "/#stories"],
      ["FAQ", "/#stories"],
    ],
  },
  {
    title: "Support",
    items: [
      ["Terms and Conditions", "/#about"],
      ["Customers", "/#stories"],
      ["Privacy Statements", "/#about"],
    ],
  },
  {
    title: "Contact",
    items: [
      ["+91 7999913023", "tel:+917999913023"],
      ["info@aaryastays.com", "mailto:info@aaryastays.com"],
    ],
  },
  {
    title: "Social",
    items: [
      ["Twitter / X", "https://x.com"],
      ["Instagram", "https://instagram.com"],
      ["Facebook", "https://facebook.com"],
    ],
  },
];

export function Footer() {
  return (
    <footer>
      <section className="relative flex min-h-[420px] items-center justify-center overflow-hidden px-6 py-16 text-center text-white md:min-h-[479px]">
        <img src="/images/cta-bed.png" alt="" className="absolute inset-0 h-full w-full object-cover object-bottom" />
        <div className="absolute inset-0 bg-black/25" />
        <div className="relative z-10 max-w-[590px]">
          <h2 className="font-display text-[32px] font-semibold tracking-[0.8px] md:text-[40px]">Your next stay is waiting.</h2>
          <p className="mt-3 text-[15px] leading-[1.6] tracking-[0.3px]">
            Join thousands of women who trust Aarya Stays for safe, curated travel across India. Your perfect stay is just one click away.
          </p>
          <a
            href="tel:+917999913023"
            className="mt-8 inline-flex h-[60px] w-[220px] items-center justify-center rounded-[10px] border border-white text-[15px] font-semibold"
          >
            Speak to Our Team
          </a>
        </div>
      </section>
      <div className="bg-footer px-6 py-12 text-white md:px-[100px]">
        <div className="mx-auto grid max-w-[1240px] gap-10 md:grid-cols-[225px_1fr]">
          <div>
            <Logo light />
            <p className="mt-7 max-w-[225px] text-[13px] font-light leading-[1.5] tracking-[0.26px]">
              India&apos;s most trusted female-friendly stay network. Curated properties. Verified hosts. Worry-free travel.
            </p>
            <span className="mt-6 inline-flex h-[34px] items-center rounded-[10px] bg-white/10 px-4 text-[11px] font-medium">
              Female-Friendly Verified
            </span>
          </div>
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {columns.map((column) => (
              <div key={column.title}>
                <p className="font-barlow text-[16px] font-medium">{column.title}</p>
                <ul className="mt-6 space-y-5 text-[13px] text-white/70">
                  {column.items.map(([label, href]) => (
                    <li key={label}>
                      <a href={href}>{label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mx-auto mt-10 max-w-[1240px] border-t border-white/30 pt-6 text-[12px]">
          © 2026 AARYA STAYS. ALL RIGHTS RESERVED.
        </div>
      </div>
    </footer>
  );
}
