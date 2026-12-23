export type ContactMessage = {
  name: string;
  email: string;
  message: string;
};

export type ContactErrors = Partial<Record<keyof ContactMessage, string>>;

export function validateContact(input: unknown):
  | { ok: true; data: ContactMessage }
  | { ok: false; errors: ContactErrors } {
  const values: Record<string, unknown> = typeof input === "object" && input !== null
    ? input as Record<string, unknown>
    : {};
  const read = (key: keyof ContactMessage) => {
    const value = values[key];
    return typeof value === "string" ? value.trim() : "";
  };
  const data = { name: read("name"), email: read("email"), message: read("message") };
  const errors: ContactErrors = {};

  if (!data.name) errors.name = "Please enter your name.";
  else if (data.name.length > 100) errors.name = "Use 100 characters or fewer.";

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) || data.email.length > 254) {
    errors.email = "Please enter a valid email address.";
  }

  if (!data.message) errors.message = "Please enter a message.";
  else if (data.message.length > 5000) errors.message = "Use 5,000 characters or fewer.";

  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, data };
}
