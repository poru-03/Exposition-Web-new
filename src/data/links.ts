export const CAREER_FAIR_REGISTRATION_URL = 'https://industrialweek.exposition.lk/';
export const TECH_HUB_PORTAL_URL = 'https://techhub.exposition.lk/';
export const CAREER_FAIR_OPENING_MESSAGE = 'Career Fair pre-registrations are now open!';
export const CAREER_FAIR_NOTICE_EVENT = 'expo:career-fair-notice';

export function handleCareerFairRegisterClick() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(CAREER_FAIR_NOTICE_EVENT));
}
