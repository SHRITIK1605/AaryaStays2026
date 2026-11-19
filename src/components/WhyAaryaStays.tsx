import { Photo } from "./Photo";

const points = [
  ["Safe & Secure", "Verified spaces designed to give you a comfortable and worry-free stay."],
  ["Female-Friendly", "Welcoming stays where women can feel confident, comfortable, and at ease."],
  ["Comforts That Matter", "Enjoy practical amenities like Wi-Fi, AC, kitchen facilities, parking, and more."],
  ["24/7 Guest Support", "Our support team is always available whenever you need assistance."],
];

export function WhyAaryaStays() {
  return (
    <section id="about" className="mx-auto grid max-w-[1240px] items-center gap-10 px-4 py-16 md:grid-cols-[520px_1fr] md:px-0">
      <div className="relative h-[520px]">
        <Photo src="/images/why-1.webp" alt="Guest arriving in a bedroom" width={750} height={500} sizes="375px" className="absolute left-0 top-0 h-[375px] w-[375px] max-w-[78%] rounded-[30px] object-cover" />
        <Photo src="/images/why-2.webp" alt="Guests in a kitchen" width={1536} height={1024} sizes="320px" className="absolute bottom-0 right-0 h-[320px] w-[320px] max-w-[70%] rounded-[30px] object-cover shadow-xl" />
      </div>
      <div>
        <p className="text-[14px] font-semibold tracking-[0.28px] text-pine">WHY AARYA STAYS</p>
        <h2 className="mt-2 font-display text-[24px] font-semibold leading-[1.15] sm:text-[32px] md:text-[40px] md:leading-[1.2]">
          Built for comfort.
          <br />
          <span className="italic text-clay">Made for every journey</span>.
        </h2>
        <p className="mt-5 max-w-[486px] text-[15px] font-medium leading-[1.9] text-mist">
          Aarya Stays was founded with a single belief every people deserves to travel with joy, not anxiety. We handpick properties that meet our strict safety, comfort, and hospitality standards so you can focus on the experience.
        </p>
        <ul className="mt-6 space-y-4">
          {points.map(([title, text]) => (
            <li key={title} className="flex gap-4">
              <span className="grid size-[60px] shrink-0 place-items-center rounded-[20px] bg-[#EDF6F4] text-pine">✓</span>
              <span>
                <p className="text-[17px] font-semibold">{title}</p>
                <p className="text-[14px] leading-[1.5] text-mist">{text}</p>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
