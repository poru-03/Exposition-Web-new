import { useEffect, useRef, useState, type FormEvent, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, ChevronDown, ExternalLink, Loader2, X } from 'lucide-react';

const FORM_ENDPOINT =
  'https://script.google.com/macros/s/AKfycbxfYW2MuA_xkPm4WYH8oj6n7jZItdDMeTuuQKukrTYQX8FyFl4vo7Ifdj-HWF_mOk6Cjw/exec';

const EVENT_TYPE_OPTIONS = [
  'Meetup / Talk',
  'Workshop / Bootcamp',
  'Hackathon & Competition',
  'Conference / Summit',
  'Career Fair',
  'Webinar',
  'Networking / Social',
  'Exhibition / Showcase',
] as const;

const PHONE_REGEX = /^\+?[0-9]{9,15}$/;

type FormFields = {
  org: string;
  event: string;
  type: string;
  coordinator: string;
  phone: string;
};

type FormErrors = Partial<Record<keyof FormFields, string>>;

export interface CommunityRegisterModalProps {
  isOpen: boolean;
  onClose: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selector = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled]):not([tabindex="-1"])',
    'select:not([disabled]):not([tabindex="-1"])',
    'textarea:not([disabled]):not([tabindex="-1"])',
    '[tabindex]:not([tabindex="-1"])',
  ].join(',');

  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(
    (el) => el.offsetParent !== null || el === document.activeElement
  );
}

export default function CommunityRegisterModal({
  isOpen,
  onClose,
  triggerRef,
}: CommunityRegisterModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLInputElement>(null);
  const wasOpenRef = useRef(false);
  const submittingRef = useRef(false);

  const [fields, setFields] = useState<FormFields>({
    org: '',
    event: '',
    type: '',
    coordinator: '',
    phone: '',
  });
  const [website, setWebsite] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successLink, setSuccessLink] = useState<string | null>(null);

  // Lock page scroll, handle Escape + focus trap, and restore trigger focus on close
  useEffect(() => {
    if (!isOpen) {
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        triggerRef.current?.focus();
      }
      return;
    }

    wasOpenRef.current = true;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    window.__lenis?.stop();

    const focusTimer = window.requestAnimationFrame(() => {
      if (firstFieldRef.current) {
        firstFieldRef.current.focus();
      } else {
        dialogRef.current?.focus();
      }
    });

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = getFocusableElements(dialogRef.current);
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement as HTMLElement | null;

        if (e.shiftKey) {
          if (!active || active === first || !dialogRef.current.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !dialogRef.current.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.__lenis?.start();
    };
  }, [isOpen, onClose, triggerRef]);

  const validateFields = (values: FormFields): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!values.org.trim()) {
      nextErrors.org = 'Organization name is required.';
    }
    if (!values.event.trim()) {
      nextErrors.event = 'Event name is required.';
    }
    if (!values.type) {
      nextErrors.type = 'Please select an event type.';
    }
    if (!values.coordinator.trim()) {
      nextErrors.coordinator = 'Coordinator name is required.';
    }
    const strippedPhone = values.phone.replace(/[\s-]+/g, '').trim();
    if (!strippedPhone) {
      nextErrors.phone = 'Coordinator WhatsApp number is required.';
    } else if (!PHONE_REGEX.test(strippedPhone)) {
      nextErrors.phone = 'Enter a valid WhatsApp number with country code (9–15 digits).';
    }
    return nextErrors;
  };

  const handleFieldChange = (field: keyof FormFields, value: string) => {
    setFields((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
    if (submitError) setSubmitError(null);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittingRef.current) return;

    const validationErrors = validateFields(fields);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstErrorKey = (['org', 'event', 'type', 'coordinator', 'phone'] as const).find(
        (k) => validationErrors[k]
      );
      if (firstErrorKey && dialogRef.current) {
        const el = dialogRef.current.querySelector<HTMLElement>(`[name="${firstErrorKey}"]`);
        el?.focus();
      }
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);

    const cleanedPhone = fields.phone.replace(/[\s-]+/g, '').trim();

    try {
      const body = new URLSearchParams({
        org: fields.org.trim(),
        event: fields.event.trim(),
        type: fields.type,
        coordinator: fields.coordinator.trim(),
        phone: cleanedPhone,
        website,
      });

      const response = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        body,
      });

      const data = (await response.json()) as { ok?: boolean; link?: string };
      if (data && data.ok === true && typeof data.link === 'string' && data.link.trim()) {
        setSuccessLink(data.link.trim());
      } else {
        setSubmitError('Something went wrong. Please try again.');
      }
    } catch {
      setSubmitError('Something went wrong. Please try again.');
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  if (typeof document === 'undefined') return null;

  const inputBaseClass =
    'w-full rounded-xl bg-[#1A1816] border px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C896]/70 focus:border-[#E8C896]';

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="presentation"
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0 }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
          className="fixed inset-0 z-[220] flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-6 overflow-x-hidden"
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="community-modal-title"
            aria-describedby="community-modal-subtitle"
            tabIndex={-1}
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-3rem)] overflow-y-auto no-scrollbar rounded-3xl border border-[#B8894F]/45 bg-[#121110] p-5 sm:p-6 text-left shadow-[0_25px_70px_rgba(0,0,0,0.9),0_0_40px_rgba(184,137,79,0.14)] focus:outline-none"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close registration modal"
              className="absolute top-4 right-4 sm:top-5 sm:right-5 flex size-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-zinc-300 transition-colors hover:border-[#E8C896]/60 hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C896] cursor-pointer"
            >
              <X className="size-4" />
            </button>

            {successLink ? (
              <div className="py-6 sm:py-8 flex flex-col items-center text-center">
                <CheckCircle2
                  className="size-12 text-[#E8C896] drop-shadow-[0_0_22px_rgba(232,200,150,0.45)]"
                  aria-hidden="true"
                />

                <h3
                  id="community-modal-title"
                  className="mt-6 text-2xl sm:text-3xl font-extrabold text-white tracking-tight"
                  style={{ fontFamily: 'var(--font-heading)' }}
                >
                  You&apos;re in! Welcome to the community.
                </h3>

                <p
                  id="community-modal-subtitle"
                  className="mt-3 text-sm sm:text-base text-zinc-300/90 max-w-md"
                >
                  Your event has been registered. Tap below to join the Exposition WhatsApp community.
                </p>

                <a
                  href={successLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-7 inline-flex items-center justify-center gap-2.5 w-full sm:w-auto px-8 py-4 rounded-full bg-gradient-to-r from-[#F5E6C8] via-[#E8C896] to-[#c9a25f] text-black text-sm font-extrabold uppercase tracking-wider shadow-[0_10px_30px_rgba(232,200,150,0.38)] hover:brightness-110 active:scale-[0.98] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C896] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121110]"
                >
                  <span>Join WhatsApp Community</span>
                  <ExternalLink className="size-4 shrink-0" aria-hidden="true" />
                </a>
              </div>
            ) : (
              <>
                <div className="pr-10">
                  <span className="inline-block text-[11px] font-mono font-semibold uppercase tracking-[0.2em] text-[#E8C896] mb-2">
                    JOIN THE COMMUNITY
                  </span>
                  <h3
                    id="community-modal-title"
                    className="text-2xl sm:text-[1.75rem] font-extrabold text-white tracking-tight leading-tight"
                    style={{ fontFamily: 'var(--font-heading)' }}
                  >
                    Join our <span className="hero-heading">Tech Hub</span> Community
                  </h3>
                  <p
                    id="community-modal-subtitle"
                    className="mt-2 text-sm text-zinc-300/85 leading-relaxed"
                  >
                    Register your event and its coordinator, then join our community.
                  </p>
                </div>

                <form noValidate onSubmit={handleSubmit} className="mt-4 space-y-3">
                  {/* Hidden Honeypot Field */}
                  <input
                    name="website"
                    type="text"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="sr-only"
                  />

                  {/* 1. Organization Name */}
                  <div>
                    <label
                      htmlFor="community-org"
                      className="block text-xs font-semibold uppercase tracking-wider text-zinc-200 mb-1.5"
                    >
                      Organization name <span className="text-[#E8C896]">*</span>
                    </label>
                    <input
                      ref={firstFieldRef}
                      id="community-org"
                      name="org"
                      type="text"
                      required
                      value={fields.org}
                      onChange={(e) => handleFieldChange('org', e.target.value)}
                      placeholder="e.g. University of Kelaniya, Rotaract Club of Colombo"
                      aria-invalid={Boolean(errors.org)}
                      aria-describedby={errors.org ? 'community-org-error' : undefined}
                      className={`${inputBaseClass} ${
                        errors.org ? 'border-red-400/80' : 'border-white/15 hover:border-[#B8894F]/50'
                      }`}
                    />
                    {errors.org && (
                      <p id="community-org-error" role="alert" className="mt-1.5 text-xs text-red-400">
                        {errors.org}
                      </p>
                    )}
                  </div>

                  {/* 2. Event Name */}
                  <div>
                    <label
                      htmlFor="community-event"
                      className="block text-xs font-semibold uppercase tracking-wider text-zinc-200 mb-1.5"
                    >
                      Event name <span className="text-[#E8C896]">*</span>
                    </label>
                    <input
                      id="community-event"
                      name="event"
                      type="text"
                      required
                      value={fields.event}
                      onChange={(e) => handleFieldChange('event', e.target.value)}
                      placeholder="Enter your event name"
                      aria-invalid={Boolean(errors.event)}
                      aria-describedby={errors.event ? 'community-event-error' : undefined}
                      className={`${inputBaseClass} ${
                        errors.event ? 'border-red-400/80' : 'border-white/15 hover:border-[#B8894F]/50'
                      }`}
                    />
                    {errors.event && (
                      <p id="community-event-error" role="alert" className="mt-1.5 text-xs text-red-400">
                        {errors.event}
                      </p>
                    )}
                  </div>

                  {/* 3. Event Type */}
                  <div>
                    <label
                      htmlFor="community-type"
                      className="block text-xs font-semibold uppercase tracking-wider text-zinc-200 mb-1.5"
                    >
                      Event type <span className="text-[#E8C896]">*</span>
                    </label>
                    <div className="relative">
                      <select
                        id="community-type"
                        name="type"
                        required
                        value={fields.type}
                        onChange={(e) => handleFieldChange('type', e.target.value)}
                        aria-invalid={Boolean(errors.type)}
                        aria-describedby={errors.type ? 'community-type-error' : undefined}
                        style={{ colorScheme: 'dark' }}
                        className={`${inputBaseClass} appearance-none pr-10 cursor-pointer ${
                          fields.type ? 'text-white' : 'text-zinc-500'
                        } ${
                          errors.type ? 'border-red-400/80' : 'border-white/15 hover:border-[#B8894F]/50'
                        }`}
                      >
                        <option value="" disabled className="bg-[#1A1816] text-zinc-400">
                          Select event type
                        </option>
                        {EVENT_TYPE_OPTIONS.map((option) => (
                          <option key={option} value={option} className="bg-[#1A1816] text-white">
                            {option}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        aria-hidden="true"
                        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 size-4 text-[#E8C896]"
                      />
                    </div>
                    {errors.type && (
                      <p id="community-type-error" role="alert" className="mt-1.5 text-xs text-red-400">
                        {errors.type}
                      </p>
                    )}
                  </div>

                  {/* 4. Coordinator Name */}
                  <div>
                    <label
                      htmlFor="community-coordinator"
                      className="block text-xs font-semibold uppercase tracking-wider text-zinc-200 mb-1.5"
                    >
                      Coordinator name <span className="text-[#E8C896]">*</span>
                    </label>
                    <input
                      id="community-coordinator"
                      name="coordinator"
                      type="text"
                      required
                      autoComplete="name"
                      value={fields.coordinator}
                      onChange={(e) => handleFieldChange('coordinator', e.target.value)}
                      placeholder="Full name of event coordinator"
                      aria-invalid={Boolean(errors.coordinator)}
                      aria-describedby={
                        errors.coordinator ? 'community-coordinator-error' : undefined
                      }
                      className={`${inputBaseClass} ${
                        errors.coordinator
                          ? 'border-red-400/80'
                          : 'border-white/15 hover:border-[#B8894F]/50'
                      }`}
                    />
                    {errors.coordinator && (
                      <p
                        id="community-coordinator-error"
                        role="alert"
                        className="mt-1.5 text-xs text-red-400"
                      >
                        {errors.coordinator}
                      </p>
                    )}
                  </div>

                  {/* 5. Coordinator WhatsApp Number */}
                  <div>
                    <label
                      htmlFor="community-phone"
                      className="block text-xs font-semibold uppercase tracking-wider text-zinc-200 mb-1.5"
                    >
                      Coordinator WhatsApp number <span className="text-[#E8C896]">*</span>
                    </label>
                    <input
                      id="community-phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      required
                      pattern="^\+?[0-9]{9,15}$"
                      value={fields.phone}
                      onChange={(e) => handleFieldChange('phone', e.target.value)}
                      placeholder="+94 77 123 4567"
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={
                        errors.phone
                          ? 'community-phone-helper community-phone-error'
                          : 'community-phone-helper'
                      }
                      className={`${inputBaseClass} ${
                        errors.phone ? 'border-red-400/80' : 'border-white/15 hover:border-[#B8894F]/50'
                      }`}
                    />
                    <p id="community-phone-helper" className="mt-1 text-[11px] text-zinc-400">
                      Include the country code
                    </p>
                    {errors.phone && (
                      <p id="community-phone-error" role="alert" className="mt-1 text-xs text-red-400">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-400/40 bg-red-950/40 px-4 py-3 text-xs sm:text-sm text-red-200"
                    >
                      {submitError}
                    </div>
                  )}

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      aria-busy={isSubmitting}
                      className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F5E6C8] via-[#E8C896] to-[#c9a25f] text-black py-3.5 px-6 text-xs sm:text-sm font-extrabold uppercase tracking-wider shadow-[0_8px_24px_rgba(232,200,150,0.35)] hover:brightness-110 active:scale-[0.99] transition-all disabled:opacity-65 disabled:cursor-not-allowed cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E8C896] focus-visible:ring-offset-2 focus-visible:ring-offset-[#121110]"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                          <span>Submitting...</span>
                        </>
                      ) : (
                        <span>Submit</span>
                      )}
                    </button>
                  </div>

                  <p className="pt-1 text-center text-xs text-[#9A9A9A]">
                    Your details are used only to contact you about your event and for community updates.
                  </p>
                </form>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
