"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useRef } from "react";
import { Download, MapPin, Send } from "lucide-react";
import { useRevealInView } from "@/shared/ui/use-reveal-in-view";
import content from "@/content/portfolio-content.json";

export function Contact() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useRevealInView(ref, { once: true, margin: "-100px" });
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(`${content.contact.subjectPrefix} ${form.name}`);
    const body = encodeURIComponent(`${content.contact.placeholders.name}: ${form.name}\n${content.contact.placeholders.email}: ${form.email}\n\n${form.message}`);
    window.open(`mailto:${content.contact.email}?subject=${subject}&body=${body}`);
    setSent(true);
    setTimeout(() => setSent(false), 3000);
  };

  const inputClass =
    "w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-600 focus:outline-none focus:border-zinc-600 transition-colors duration-200";

  return (
    <section ref={ref} id="contact" className="relative py-24 md:py-32 px-6">


      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-start">
          {/* Left */}
          <motion.div
            initial={false}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, ease: [0.6, 0, 0.25, 1] }}
          >
            <span className="text-xs font-semibold text-blue-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden><path d="M6 0l1.5 4.5L12 6l-4.5 1.5L6 12 4.5 7.5 0 6l4.5-1.5z" fill="currentColor" /></svg>
              <span className="shine-text">{content.contact.sectionLabel}</span>
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-zinc-100 mb-4">{content.contact.heading}</h2>
            <p className="text-zinc-400 leading-relaxed mb-8">
              {content.contact.description}
            </p>
            <div className="flex items-center gap-2 text-sm text-zinc-500">
              <MapPin className="w-4 h-4 shrink-0" />
              <span>{content.basics.location}</span>
            </div>
            <div className="mt-6">
              <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-zinc-500">
                {content.resume.contactLabel}
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <a
                  href={content.resume.primaryHref}
                  download
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-blue-500/35 bg-blue-500/10 px-5 py-2.5 text-sm font-semibold text-blue-100 transition-colors duration-200 hover:border-blue-400/60 hover:bg-blue-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
                >
                  <Download className="h-4 w-4" />
                  {content.resume.primaryLabel}
                </a>
                <a
                  href={content.resume.detailedHref}
                  download
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-zinc-700 bg-zinc-900/70 px-5 py-2.5 text-sm font-semibold text-zinc-100 transition-colors duration-200 hover:border-zinc-500 hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
                >
                  <Download className="h-4 w-4" />
                  {content.resume.detailedLabel}
                </a>
              </div>
            </div>
          </motion.div>

          {/* Right — form */}
          <motion.form
            onSubmit={handleSubmit}
            initial={false}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.6, 0, 0.25, 1] }}
            className="flex flex-col gap-4"
          >
            <input
              required
              placeholder={content.contact.placeholders.name}
              value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className={inputClass}
            />
            <input
              required
              type="email"
              placeholder={content.contact.placeholders.email}
              value={form.email}
              onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
              className={inputClass}
            />
            <textarea
              required
              placeholder={content.contact.placeholders.message}
              rows={5}
              value={form.message}
              onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
              className={`${inputClass} resize-none`}
            />
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-zinc-800 border border-zinc-700 text-sm font-semibold text-zinc-100 hover:bg-zinc-700 hover:border-zinc-600 transition-all duration-200 active:scale-[0.98]"
            >
              {sent ? content.contact.sentLabel : (
                <><Send className="w-4 h-4" /> {content.contact.submitLabel}</>
              )}
            </button>
          </motion.form>
        </div>
      </div>
    </section>
  );
}
