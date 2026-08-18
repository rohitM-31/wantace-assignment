const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContact(contact) {
  const errors = {};
  if (!contact.name || contact.name.trim().length < 2) errors.name = 'Enter your full name';
  if (!contact.phone || contact.phone.trim().length ==10) errors.phone = 'Enter a valid phone number';
  if (!contact.email || !EMAIL_RE.test(contact.email.trim())) errors.email = 'Enter a valid email address';
  return errors;
}

export default function ContactStep({ contact, onChange, errors }) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-lg font-semibold text-gray-900">Almost there - where should we send your estimate?</h2>
        <p className="text-sm text-gray-500 mt-1">We'll text or call if we need any details to firm this up.</p>
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-700">Full name</label>
        <input
          type="text"
          value={contact.name}
          onChange={(e) => onChange('name', e.target.value)}
          className={`p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 ${
            errors.name ? 'border-red-400' : 'border-gray-300'
          }`}
          placeholder="Jane Homeowner"
        />
        {errors.name ? <p className="text-sm text-red-600">{errors.name}</p> : null}
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-700">Phone</label>
        <input
          type="tel"
          value={contact.phone}
          onChange={(e) => onChange('phone', e.target.value)}
          className={`p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 ${
            errors.phone ? 'border-red-400' : 'border-gray-300'
          }`}
          placeholder="+91 9876543210"
        />
        {errors.phone ? <p className="text-sm text-red-600">{errors.phone}</p> : null}
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-gray-700">Email</label>
        <input
          type="email"
          value={contact.email}
          onChange={(e) => onChange('email', e.target.value)}
          className={`p-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 ${
            errors.email ? 'border-red-400' : 'border-gray-300'
          }`}
          placeholder="jane@example.com"
        />
        {errors.email ? <p className="text-sm text-red-600">{errors.email}</p> : null}
      </div>
    </div>
  );
}
