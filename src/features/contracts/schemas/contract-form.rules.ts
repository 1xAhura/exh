/** Shared rules/patterns for the contract form. */

/** Backend `NaiveDate` wire format. */
export const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** Backend `NaiveTime` wire format accepted for input (HH:MM). */
export const HHMM_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
