import React, { useEffect, useId, useRef, useState } from "react";
import { Check, Copy, Info, Mail, MapPin, Phone, Send } from "lucide-react";
import Container from "../../components/common/Container";
import Card from "../../components/common/Card";
import Button from "../../components/common/Button";
import { BRAND } from "../../utils/utils";

const INITIAL_FORM = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateField(name, value) {
  const trimmed = value.trim();
  if (name === "name") {
    if (!trimmed) return "Please enter your name.";
    if (trimmed.length < 2) return "Name must be at least 2 characters.";
  }
  if (name === "email") {
    if (!trimmed) return "Please enter your email address.";
    if (!EMAIL_PATTERN.test(trimmed)) return "Please enter a valid email address.";
  }
  if (name === "message") {
    if (!trimmed) return "Please enter a message.";
    if (trimmed.length < 10) return "Message must be at least 10 characters.";
  }
  return "";
}

const ContactUs = () => {
  const baseId = useId();
  const nameRef = useRef(null);
  const emailRef = useRef(null);
  const messageRef = useRef(null);

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [preparedDraft, setPreparedDraft] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.title = "Contact — Studify";
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      const nextError = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: nextError }));
    }
  };

  const handleBlur = (event) => {
    const { name, value } = event.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const fieldError = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: fieldError }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {
      name: validateField("name", form.name),
      email: validateField("email", form.email),
      message: validateField("message", form.message),
    };
    setTouched({ name: true, email: true, subject: true, message: true });
    setErrors(nextErrors);

    if (nextErrors.name) {
      nameRef.current?.focus();
      return;
    }
    if (nextErrors.email) {
      emailRef.current?.focus();
      return;
    }
    if (nextErrors.message) {
      messageRef.current?.focus();
      return;
    }

    const cleanSubject =
      form.subject.trim() || `Studify inquiry from ${form.name.trim()}`;
    const bodyLines = [
      `Name: ${form.name.trim()}`,
      `Reply-to: ${form.email.trim()}`,
      "",
      form.message.trim(),
    ].join("\n");

    const mailtoHref = `mailto:${BRAND.supportEmail}?subject=${encodeURIComponent(
      cleanSubject
    )}&body=${encodeURIComponent(bodyLines)}`;

    setPreparedDraft({
      subject: cleanSubject,
      body: bodyLines,
      mailtoHref,
    });
    setCopied(false);
  };

  const handleCopyMessage = async () => {
    if (!preparedDraft || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(
        `To: ${BRAND.supportEmail}\nSubject: ${preparedDraft.subject}\n\n${preparedDraft.body}`
      );
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const contactItems = [
    {
      icon: Mail,
      label: "Email",
      value: BRAND.supportEmail,
      href: `mailto:${BRAND.supportEmail}`,
    },
    {
      icon: Phone,
      label: "Phone",
      value: BRAND.supportPhone,
      href: `tel:${BRAND.supportPhone}`,
    },
    {
      icon: MapPin,
      label: "Location",
      value: BRAND.address,
      href: null,
    },
  ];

  const inputBaseClass = (hasError) =>
    `w-full rounded-lg border bg-white px-4 py-3 text-base sm:text-sm text-ink placeholder:text-ink-subtle transition-colors ${
      hasError
        ? "border-terracotta focus:border-terracotta"
        : "border-ink/20 focus:border-terracotta"
    }`;

  return (
    <div className="bg-paper text-ink py-16 sm:py-24">
      <Container>
        <div className="max-w-2xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-terracotta">
            Contact Us
          </p>
          <h1 className="font-serif text-4xl leading-[1.1] tracking-[-0.02em] text-ink sm:text-5xl">
            Get in touch with the Studify team.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-ink-muted sm:text-lg">
            Have questions about study sessions, mentor upgrades, or your learning workspace? Reach out using our contact details below or compose an email inquiry.
          </p>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Contact Information */}
          <div className="space-y-4 lg:col-span-5">
            <h2 className="font-serif text-2xl text-ink">Direct Contact Details</h2>
            <p className="text-sm leading-relaxed text-ink-muted">
              Use the official contact channels listed below for support and general inquiries.
            </p>

            <div className="mt-6 space-y-3">
              {contactItems.map((item) => {
                const ItemIcon = item.icon;
                return (
                  <Card key={item.label} className="flex items-start gap-4 p-5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-paper text-terracotta border border-ink/10">
                      <ItemIcon size={18} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-subtle">
                        {item.label}
                      </p>
                      {item.href ? (
                        <a
                          href={item.href}
                          className="mt-1 block break-all text-sm font-medium text-ink hover:text-terracotta-hover transition-colors"
                        >
                          {item.value}
                        </a>
                      ) : (
                        <p className="mt-1 text-sm font-medium text-ink">{item.value}</p>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>

            <div className="rounded-xl border border-ink/10 bg-sage/45 p-5 text-xs leading-relaxed text-ink-muted flex items-start gap-3">
              <Info size={16} className="mt-0.5 shrink-0 text-ink" aria-hidden="true" />
              <p>
                Note: The contact form validates your message and prepares an email draft for your mail client—Studify does not transmit contact forms directly through a backend API endpoint.
              </p>
            </div>
          </div>

          {/* Contact Form */}
          <div className="lg:col-span-7">
            <Card className="p-6 sm:p-10">
              <h2 className="font-serif text-2xl text-ink">Compose a Message</h2>
              <p className="mt-1.5 text-sm text-ink-muted">
                Fill out the fields below to validate and prepare your message for{" "}
                <span className="font-medium text-ink">{BRAND.supportEmail}</span>.
              </p>

              <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-5">
                <div>
                  <label
                    htmlFor={`${baseId}-name`}
                    className="mb-1.5 block text-sm font-medium text-ink"
                  >
                    Full Name <span className="text-terracotta" aria-hidden="true">*</span>
                  </label>
                  <input
                    ref={nameRef}
                    id={`${baseId}-name`}
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={form.name}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={Boolean(touched.name && errors.name)}
                    aria-describedby={errors.name ? `${baseId}-name-err` : undefined}
                    placeholder="Your full name"
                    className={inputBaseClass(touched.name && errors.name)}
                  />
                  {touched.name && errors.name && (
                    <p
                      id={`${baseId}-name-err`}
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-terracotta-hover"
                    >
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor={`${baseId}-email`}
                    className="mb-1.5 block text-sm font-medium text-ink"
                  >
                    Email Address <span className="text-terracotta" aria-hidden="true">*</span>
                  </label>
                  <input
                    ref={emailRef}
                    id={`${baseId}-email`}
                    name="email"
                    type="email"
                    autoComplete="email"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                    value={form.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={Boolean(touched.email && errors.email)}
                    aria-describedby={errors.email ? `${baseId}-email-err` : undefined}
                    placeholder="you@example.com"
                    className={inputBaseClass(touched.email && errors.email)}
                  />
                  {touched.email && errors.email && (
                    <p
                      id={`${baseId}-email-err`}
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-terracotta-hover"
                    >
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor={`${baseId}-subject`}
                    className="mb-1.5 block text-sm font-medium text-ink"
                  >
                    Subject <span className="text-xs font-normal text-ink-subtle">(optional)</span>
                  </label>
                  <input
                    id={`${baseId}-subject`}
                    name="subject"
                    type="text"
                    value={form.subject}
                    onChange={handleChange}
                    placeholder="Question about study sessions or mentor access"
                    className={inputBaseClass(false)}
                  />
                </div>

                <div>
                  <label
                    htmlFor={`${baseId}-message`}
                    className="mb-1.5 block text-sm font-medium text-ink"
                  >
                    Message <span className="text-terracotta" aria-hidden="true">*</span>
                  </label>
                  <textarea
                    ref={messageRef}
                    id={`${baseId}-message`}
                    name="message"
                    rows={5}
                    required
                    value={form.message}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    aria-invalid={Boolean(touched.message && errors.message)}
                    aria-describedby={errors.message ? `${baseId}-message-err` : undefined}
                    placeholder="Write your question or feedback..."
                    className={inputBaseClass(touched.message && errors.message)}
                  />
                  {touched.message && errors.message && (
                    <p
                      id={`${baseId}-message-err`}
                      role="alert"
                      className="mt-1.5 text-xs font-medium text-terracotta-hover"
                    >
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="pt-2">
                  <Button type="submit" variant="primary" size="lg" className="w-full sm:w-auto">
                    <Send size={16} aria-hidden="true" />
                    Prepare Email Message
                  </Button>
                </div>
              </form>

              {preparedDraft && (
                <div
                  role="status"
                  className="mt-6 rounded-xl border border-sage-strong/35 bg-sage/40 p-5"
                >
                  <p className="text-sm font-semibold text-ink">
                    Your inquiry is validated and ready to send via your email app.
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                    Because this platform does not store contact form submissions on a backend server, click below to open your email client addressed to{" "}
                    <span className="font-medium text-ink">{BRAND.supportEmail}</span> or copy the formatted message.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Button href={preparedDraft.mailtoHref} variant="secondary" size="sm">
                      <Mail size={14} aria-hidden="true" />
                      Open Email Client
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleCopyMessage}
                    >
                      {copied ? (
                        <>
                          <Check size={14} aria-hidden="true" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy size={14} aria-hidden="true" />
                          Copy Message
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      </Container>
    </div>
  );
};

export default ContactUs;
