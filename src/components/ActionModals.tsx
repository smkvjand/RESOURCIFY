import { useState } from "react";
import { X } from "lucide-react";
import type { OrgProfile, ResourceItem } from "../types";

interface ContactModalProps {
  resource: ResourceItem;
  onClose: () => void;
  onSend: (subject: string, body: string) => void;
}

export function ContactModal({ resource, onClose, onSend }: ContactModalProps) {
  const [subject, setSubject] = useState(`Pickup inquiry: ${resource.title}`);
  const [body, setBody] = useState(
    `Hello ${resource.orgName}, we would like to confirm loading bay access and available pickup windows this week.`
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    onSend(subject.trim(), body.trim());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-graphite/45 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 lg:p-7 shadow-xl space-y-5"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2
              id="contact-modal-title"
              className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
            >
              Contact {resource.orgName}
            </h2>
            <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Listing #{resource.id} · {resource.pickupArea}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container flex items-center justify-center text-light-on-surface dark:text-dark-on-surface cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.85} />
          </button>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="msg-subject"
            className="block font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
          >
            Subject
          </label>
          <input
            id="msg-subject"
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-5 py-3 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="msg-body"
            className="block font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
          >
            Message
          </label>
          <textarea
            id="msg-body"
            rows={4}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-4 py-3 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-label-lg cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:opacity-95 cursor-pointer"
          >
            Send Message
          </button>
        </div>
      </form>
    </div>
  );
}

interface RequestModalProps {
  resource: ResourceItem;
  profile: OrgProfile;
  onClose: () => void;
  onSubmit: (quantityNeeded: number, notes: string) => void;
}

export function RequestModal({
  resource,
  profile,
  onClose,
  onSubmit,
}: RequestModalProps) {
  const [quantityNeeded, setQuantityNeeded] = useState(
    Math.min(resource.quantity, 40)
  );
  const [notes, setNotes] = useState(
    `Requesting collection on behalf of ${profile.fullName} (${profile.city}). We can arrange transport with institutional ID during ${resource.availabilityHours}.`
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clamped = Math.max(1, Math.min(resource.quantity, Math.round(quantityNeeded)));
    onSubmit(clamped, notes.trim());
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-graphite/45 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="request-modal-title"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-xl p-6 lg:p-7 shadow-xl space-y-5"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h2
              id="request-modal-title"
              className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface"
            >
              Request this resource
            </h2>
            <p className="font-body text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {resource.title} · {resource.quantity} {resource.unitLabel} available
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container flex items-center justify-center text-light-on-surface dark:text-dark-on-surface cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={1.85} />
          </button>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="req-modal-qty"
            className="block font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
          >
            Quantity needed (max {resource.quantity})
          </label>
          <input
            id="req-modal-qty"
            type="number"
            min={1}
            max={resource.quantity}
            value={quantityNeeded}
            onChange={(e) => setQuantityNeeded(Number(e.target.value))}
            className="w-full rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-5 py-3 text-body-md font-mono tabular-nums text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="req-modal-notes"
            className="block font-body text-label-lg text-light-on-surface dark:text-dark-on-surface"
          >
            Intended use &amp; pickup plan
          </label>
          <textarea
            id="req-modal-notes"
            rows={4}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border-0 px-4 py-3 text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-label-lg cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg hover:opacity-95 cursor-pointer"
          >
            Confirm Request
          </button>
        </div>
      </form>
    </div>
  );
}
