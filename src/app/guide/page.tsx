import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Naap ki guide — mukut, kada aur chandi ki dekhbhaal',
  description:
    'Murti ki height kaise napein, kada ka size kaise nikalein, aur chandi ke shringar ki dekhbhaal kaise karein. Kab kaun sa shringar chadhaya jata hai.',
  alternates: { canonical: '/guide' },
};

export default function GuidePage() {
  return (
    <section className="bg-paper pb-[76px] pt-[60px]">
      <div className="shell grid grid-cols-2 gap-14 max-[860px]:grid-cols-1 max-[860px]:gap-10">
        <div>
          <h1 className="mb-5 text-[clamp(26px,3vw,36px)] leading-snug">
            Shringar chadhane se pehle <span className="font-deva text-mor">ye naap zaroor dekh lein</span>
          </h1>
          <p className="max-w-[60ch] text-ink-soft">
            Sabse zyada return isi wajah se aate hain — mukut murti se bada ya chhota. Do minute mein ho jata hai.
          </p>

          <h2 className="mb-[7px] mt-[26px] font-serif text-[19px]">Murti ki height napne ka tarika</h2>
          <p className="max-w-[60ch] text-ink-soft">
            Charan se mukut tak seedhi height lein, inch mein. 6&quot; murti par 2.5&quot; mukut, 9&quot; par 3.5&quot;,
            12&quot; par 4.5&quot; baithta hai. Darbar ki badi pratima ke liye hum custom banate hain.
          </p>

          <h2 className="mb-[7px] mt-[26px] font-serif text-[19px]">Kada ka size</h2>
          <p className="max-w-[60ch] text-ink-soft">
            Haath ke sabse chaude hisse par dhaaga lapet kar inch mein naapein, usme 0.2&quot; jod dein. Mard ke liye
            aam taur par 2.6&quot;–2.8&quot;, mahilaon ke liye 2.2&quot;–2.4&quot;.
          </p>

          <h2 className="mb-[7px] mt-[26px] font-serif text-[19px]">Chandi ki dekhbhaal</h2>
          <p className="max-w-[60ch] text-ink-soft">
            Hafte mein ek baar sookhe soft kapde se pochein. Kala pad jaye to haldi-nimbu nahi — sirf silver cloth.
            Itar aur agarbatti ke dhuen se door rakhein.
          </p>

          <p className="mt-[30px] border-l-[3px] border-kesari py-1 pl-5 font-deva text-[19px] leading-relaxed">
            जो शृंगार प्रेम से चढ़ता है, वही दरबार में सबसे सुंदर लगता है।
          </p>
        </div>

        <div>
          <h2 className="mb-5 font-serif text-[clamp(26px,3vw,36px)] leading-snug">Kab kya chadhaya jata hai</h2>
          <p className="max-w-[60ch] text-ink-soft">
            Khatu ki parampara mein har mauke ka apna shringar hai. Yeh list bhakton aur pujariyon se poochh kar banayi gayi hai.
          </p>

          <h3 className="mb-[7px] mt-[26px] font-serif text-[19px]">Har Ekadashi</h3>
          <p className="max-w-[60ch] text-ink-soft">
            Kesari ya peela poshak, taazi tulsi mala, aur mor chhadi. Baba ko Ekadashi sabse priya hai — bahut bhakt
            isi din naya shringar chadhate hain.
          </p>

          <h3 className="mb-[7px] mt-[26px] font-serif text-[19px]">Phalgun Mela</h3>
          <p className="max-w-[60ch] text-ink-soft">
            Saal ka sabse bada mauka. Nishan, chhatra aur poora shringar set. Mela ke 3 hafte pehle order karein —
            baad mein karigar booked ho jate hain.
          </p>

          <h3 className="mb-[7px] mt-[26px] font-serif text-[19px]">Nishan yatra</h3>
          <p className="max-w-[60ch] text-ink-soft">
            Nishan ke saath mazboot danda aur ghungroo. Hum 3 feet se 11 feet tak ka nishan banate hain, naam aur
            gaon ki chhapai ke saath.
          </p>

          <h3 className="mb-[7px] mt-[26px] font-serif text-[19px]">Ghar ka darbar</h3>
          <p className="max-w-[60ch] text-ink-soft">
            Chhoti pratima, chandi ki charan paduka, aur ek kada bhakt ke liye. Grah pravesh aur janmdin par yeh
            sabse zyada bhent diya jata hai.
          </p>

          <Link href="/shop" className="btn btn-dark mt-8">Shringar dekhein</Link>
        </div>
      </div>
    </section>
  );
}
