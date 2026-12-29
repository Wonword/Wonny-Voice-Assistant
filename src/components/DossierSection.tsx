import React from 'react';
import { ArrowUpRight, Download, FileText } from 'lucide-react';
import { WON_PROFILE } from '../data/wonProfile';

interface DossierSectionProps {
  onAskTopic: (prompt: string) => void;
}

export const DossierSection: React.FC<DossierSectionProps> = ({ onAskTopic }) => {
  return (
    <div className="w-full">
      {/* 01. Biography & Key Figures */}
      <section
        id="biography"
        className="max-w-6xl mx-auto px-6 lg:px-10 py-20 lg:py-24 border-t border-[#DED6C6]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-4 space-y-6">
            <div>
              <p className="text-xs font-medium tracking-wide text-[#635B52]">01. Biography</p>
              <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-normal tracking-tight text-[#1E1B18] leading-[1.15] text-balance">
                Scholar, educator, and builder across continents.
              </h2>
            </div>

            <figure className="max-w-[240px]">
              <div className="relative aspect-square w-full rounded-2xl overflow-hidden border border-[#DED6C6] bg-[#EFEAE0] flex items-center justify-center">
                <span className="font-serif text-3xl text-[#8B6947]" aria-hidden="true">
                  WK
                </span>
                <img
                  src={WON_PROFILE.photoUrl}
                  alt="Dr. Won Kim — Associate Professor in Paris"
                  referrerPolicy="no-referrer"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  className="absolute inset-0 w-full h-full object-cover object-top"
                />
              </div>
              <figcaption className="mt-2.5 font-serif italic text-sm text-[#635B52]">
                Dr. Won Kim — ESCE Grande École, Paris
              </figcaption>
            </figure>
          </div>

          <div className="lg:col-span-8 lg:pt-8 space-y-5 text-[15px] leading-[1.75] text-[#4A433B] max-w-2xl">
            <p>{WON_PROFILE.summary}</p>
            <p>
              Based in Paris since the early 2000s, Dr. Won Kim bridges executive management
              education with frontier technologies—guiding MBA and DBA candidates in artificial
              intelligence, machine learning, robotics, and blockchain while drawing on a doctoral
              foundation in philosophy, aesthetics, and corporeal mime from Université Paris 8.
            </p>
          </div>
        </div>

        {/* Full-width 4-column typographic figures strip */}
        <div className="mt-14 pt-10 border-t border-[#DED6C6] grid grid-cols-2 lg:grid-cols-4 gap-8">
          {WON_PROFILE.highlights.map((item) => (
            <div key={item.label} className="space-y-1.5">
              <p className="font-serif text-4xl font-normal text-[#1E1B18] tabular-nums">
                {item.value}
              </p>
              <p className="text-sm text-[#635B52]">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 02. Career, Education & Core Expertise */}
      <section
        id="expertise"
        className="max-w-6xl mx-auto px-6 lg:px-10 py-20 lg:py-24 border-t border-[#DED6C6]"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#635B52]">
              02. Career & Academic Record
            </p>
            <h2 className="mt-3 font-serif text-3xl sm:text-4xl font-normal tracking-tight text-[#1E1B18] leading-[1.15]">
              Experience, scholarship, and disciplines.
            </h2>
          </div>
          <p className="text-sm text-[#635B52] max-w-sm">
            Select any role below to ask Wonny for deeper context in your chosen language.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-start">
          {/* Left: Chronological Experience Ledger */}
          <div className="lg:col-span-7 divide-y divide-[#DED6C6] border-t border-b border-[#DED6C6]">
            {WON_PROFILE.experience.map((item) => (
              <article
                key={`${item.organization}-${item.period}`}
                className="py-6 group transition-colors"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="font-serif text-2xl font-medium text-[#1E1B18]">
                    {item.organization}
                  </h3>
                  <span className="text-xs text-[#635B52] tabular-nums whitespace-nowrap">
                    {item.period}
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-[#635B52]">
                  <span className="font-medium text-[#3B342D]">{item.role}</span>
                  {item.location ? (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{item.location}</span>
                    </>
                  ) : null}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[#4A433B]">{item.summary}</p>
                <div className="mt-3">
                  <button
                    type="button"
                    onClick={() =>
                      onAskTopic(
                        `Tell me more about Dr. Won Kim's work as ${item.role} at ${item.organization}.`
                      )
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8B6947] hover:text-[#1E1B18] transition-colors cursor-pointer focus-visible:outline-none focus-visible:underline whitespace-nowrap"
                  >
                    <span>Ask Wonny about this role</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* Right: Education, Core Expertise, Languages, Service */}
          <aside className="lg:col-span-5 space-y-12">
            {/* Education */}
            <div>
              <h3 className="font-serif text-2xl font-medium text-[#1E1B18] pb-3 border-b border-[#DED6C6]">
                Education
              </h3>
              <div className="divide-y divide-[#DED6C6]/70">
                {WON_PROFILE.education.map((edu) => (
                  <div key={`${edu.institution}-${edu.period}`} className="py-4">
                    <div className="flex items-baseline justify-between gap-4">
                      <p className="text-sm font-medium text-[#1E1B18]">{edu.institution}</p>
                      <span className="text-xs text-[#635B52] tabular-nums whitespace-nowrap">
                        {edu.period}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-[#4A433B]">{edu.degree}</p>
                    {edu.detail ? (
                      <p className="mt-1.5 text-xs leading-relaxed text-[#635B52] italic font-serif text-[15px]">
                        {edu.detail}
                      </p>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>

            {/* Core Expertise — Zero-Pill Editorial Typography */}
            <div>
              <h3 className="font-serif text-2xl font-medium text-[#1E1B18] pb-3 border-b border-[#DED6C6]">
                Core Expertise
              </h3>
              <p className="mt-4 text-sm leading-[2] text-[#3B342D]">
                {WON_PROFILE.expertise.map((topic, index) => (
                  <React.Fragment key={topic}>
                    <span>{topic}</span>
                    {index < WON_PROFILE.expertise.length - 1 ? (
                      <span className="mx-2.5 text-[#A59988]" aria-hidden="true">
                        ·
                      </span>
                    ) : null}
                  </React.Fragment>
                ))}
              </p>
            </div>

            {/* Languages */}
            <div>
              <h3 className="font-serif text-2xl font-medium text-[#1E1B18] pb-3 border-b border-[#DED6C6]">
                Languages
              </h3>
              <dl className="mt-2 divide-y divide-[#DED6C6]/60">
                {WON_PROFILE.languages.map((lang) => (
                  <div
                    key={lang.name}
                    className="py-2.5 flex items-baseline justify-between gap-4 text-sm"
                  >
                    <dt className="text-[#1E1B18] font-medium">
                      {lang.name}
                      {lang.note ? (
                        <span className="ml-2 text-xs font-normal text-[#635B52]">
                          ({lang.note})
                        </span>
                      ) : null}
                    </dt>
                    <dd className="text-xs text-[#635B52]">{lang.level}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Service & Activities */}
            <div>
              <h3 className="font-serif text-2xl font-medium text-[#1E1B18] pb-3 border-b border-[#DED6C6]">
                Service & Activities
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-[#4A433B]">
                {WON_PROFILE.service.map((entry) => (
                  <li key={entry}>{entry}</li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      {/* 03. Curriculum Vitae & Direct Contact */}
      <section
        id="cv"
        className="bg-[#EFEAE0]/70 border-t border-[#DED6C6] py-20 lg:py-24"
      >
        <div className="max-w-6xl mx-auto px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-medium tracking-wide text-[#635B52]">
              03. Curriculum Vitae & Direct Contact
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-normal text-[#1E1B18] tracking-tight">
              Reach Dr. Won Kim in Paris.
            </h2>
            <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#4A433B]">
              <a
                href={`mailto:${WON_PROFILE.email}`}
                className="underline decoration-[#C4B8A3] underline-offset-4 hover:text-[#1E1B18] hover:decoration-[#1E1B18] transition-colors"
              >
                {WON_PROFILE.email}
              </a>
              <span aria-hidden="true" className="text-[#A59988]">
                ·
              </span>
              <a
                href="tel:+33671619394"
                className="tabular-nums underline decoration-[#C4B8A3] underline-offset-4 hover:text-[#1E1B18] hover:decoration-[#1E1B18] transition-colors"
              >
                {WON_PROFILE.phone}
              </a>
              <span aria-hidden="true" className="text-[#A59988]">
                ·
              </span>
              <span>{WON_PROFILE.location}</span>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-wrap lg:justify-end items-center gap-3">
            <a
              href={WON_PROFILE.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-full bg-[#1E1B18] text-[#F7F3EB] hover:bg-[#352F29] transition-colors whitespace-nowrap shrink-0"
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>View Resume PDF</span>
            </a>
            <a
              href={WON_PROFILE.resumeUrl}
              download="Won_Kim_PhD_Resume.pdf"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-full border border-[#C9BEA9] text-[#1E1B18] hover:border-[#1E1B18] transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Download</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
