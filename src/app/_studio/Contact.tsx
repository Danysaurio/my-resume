"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { TbChevronDown, TbSend } from "react-icons/tb";
import { names, projectSlugs, type ProjectSlug } from "@/arcade/projects";
import type copy from "@/arcade/content.json";

type FormCopy = typeof copy.es.studio.form;
type Status = "idle" | "pending" | "sent" | "error";
type Example = ProjectSlug | "catedral";
type Selection = { service?: number; example?: Example; video?: string };
type Field = "name" | "email" | "message";
type Errors = Partial<Record<Field, string>>;
const ContactContext = createContext<{
  selection: Selection;
  select: (selection: Selection) => void;
  status: Status;
  setStatus: (status: Status) => void;
} | null>(null);

function useContact() {
  const contact = useContext(ContactContext);
  if (!contact) throw new Error("ContactProvider is missing");
  return contact;
}

function exampleDetails(example: Example, cathedral: string) {
  if (example === "catedral") return { service: 2, name: cathedral };
  const website = example === "ingen" || example === "vicoria";
  return {
    service: website ? 1 : 3,
    name: names[projectSlugs.indexOf(example)],
  };
}

// Public form identifier, not an account credential.
const formKey = "38d2a971-6897-4c4d-b120-677f39f9e043";

export function ContactProvider({ children }: { children: ReactNode }) {
  const [selection, select] = useState<Selection>({});
  const [status, setStatus] = useState<Status>("idle");

  // The case studies and the cathedral are separate documents.
  useEffect(() => {
    const url = new URL(window.location.href);
    const slug = url.searchParams.get("consulta");
    const example = [...projectSlugs, "catedral" as const].find(
      (id) => id === slug,
    );
    if (!example) return;
    const frame = requestAnimationFrame(() => {
      select({ example });
      url.searchParams.delete("consulta");
      url.hash = "contact";
      window.history.replaceState(window.history.state, "", url);
      const section = document.getElementById("contact");
      section?.focus({ preventScroll: true });
      section?.scrollIntoView({ behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <ContactContext.Provider value={{ selection, select, status, setStatus }}>
      {children}
    </ContactContext.Provider>
  );
}

export function ContactLink({
  service,
  example,
  video,
  className,
  children,
}: Selection & { className: string; children: ReactNode }) {
  const { select, status, setStatus } = useContact();
  return (
    <a
      href="#contact"
      className={className}
      onClick={(event) => {
        if (
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey ||
          event.altKey ||
          status === "pending"
        )
          return;
        event.currentTarget.closest("dialog")?.close();
        if (example || service) select({ service, example, video });
        if (status === "sent") setStatus("idle");
      }}
    >
      {children}
    </a>
  );
}

export function ContactForm({
  t,
  cathedral,
}: {
  t: FormCopy;
  cathedral: string;
}) {
  const { selection, select, status, setStatus } = useContact();
  const pending = status === "pending";
  const details =
    selection.example && exampleDetails(selection.example, cathedral);
  const reference = selection.video ?? details?.name;
  const serviceIndex = details?.service ?? selection.service ?? 0;
  const [errors, setErrors] = useState<Errors>({});
  const result = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (status === "error" || status === "sent") result.current?.focus();
  }, [status]);

  function validate(input: HTMLInputElement | HTMLTextAreaElement) {
    if (!input.value.trim()) {
      if (input.name === "name") return t.missingName;
      if (input.name === "email") return t.missingEmail;
      return t.missingMessage;
    }
    if (input.validity.typeMismatch) return t.invalidEmail;
  }

  function field(name: Field) {
    const check = (
      event: FormEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
      const error = validate(event.currentTarget);
      setErrors((previous) => ({ ...previous, [name]: error }));
    };
    return {
      name,
      required: true,
      disabled: pending,
      "aria-invalid": errors[name] ? true : undefined,
      "aria-describedby": errors[name] ? name + "-error" : undefined,
      onBlur: check,
      onChange: errors[name] ? check : undefined,
    };
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || status === "sent") return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    if (fields.get("botcheck")) return;
    const invalid: Errors = {};
    let first: HTMLElement | undefined;
    for (const key of ["name", "email", "message"] as const) {
      const input = form.elements.namedItem(key) as
        HTMLInputElement | HTMLTextAreaElement;
      const error = validate(input);
      if (error) {
        invalid[key] = error;
        first ??= input;
      }
      fields.set(key, input.value.trim());
    }
    setErrors(invalid);
    if (first) {
      first.focus();
      return;
    }
    const service = String(fields.get("servicio") || t.general);
    fields.set("servicio", service);
    fields.set("subject", "Daniel Zavala · " + service);
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 18000);
    setStatus("pending");
    try {
      const result = await fetch(form.action, {
        method: "POST",
        body: fields,
        credentials: "omit",
        headers: { Accept: "application/json" },
        signal: controller.signal,
      });
      if (!result.ok || (await result.json()).success !== true)
        throw new Error("Submission failed");
      form.reset();
      select({});
      setStatus("sent");
    } catch {
      setStatus("error");
    } finally {
      clearTimeout(timeout);
    }
  }

  return (
    <form
      id="inline-form"
      data-status={status}
      aria-labelledby="ask"
      action="https://api.web3forms.com/submit"
      method="post"
      noValidate
      onSubmit={submit}
      aria-busy={pending}
      onInput={() => {
        if (status === "sent" || status === "error") setStatus("idle");
      }}
    >
      <input type="hidden" name="access_key" value={formKey} />
      <input type="hidden" name="from_name" value="Consultas · Daniel Zavala" />
      <input
        type="checkbox"
        name="botcheck"
        tabIndex={-1}
        autoComplete="off"
        hidden
        aria-hidden="true"
      />
      <div className="who">
        <div className="question">
          <label htmlFor="nombre">{t.name}</label>
          <input
            id="nombre"
            type="text"
            autoComplete="name"
            maxLength={80}
            placeholder={t.nameExample}
            {...field("name")}
          />
          <small id="name-error" role="alert">
            {errors.name}
          </small>
        </div>
        <div className="question">
          <label htmlFor="correo">{t.email}</label>
          <input
            id="correo"
            type="email"
            autoComplete="email"
            maxLength={254}
            placeholder={t.emailExample}
            {...field("email")}
          />
          <small id="email-error" role="alert">
            {errors.email}
          </small>
        </div>
      </div>
      <div className="question">
        <label htmlFor="serv">{t.need}</label>
        <div className="picker">
          <select
            id="serv"
            name="servicio"
            disabled={pending}
            value={serviceIndex ? t.options[serviceIndex] : ""}
            aria-describedby={reference ? "reference" : undefined}
            onChange={(event) =>
              select({ service: event.currentTarget.selectedIndex })
            }
          >
            {t.options.map((option, i) => (
              <option key={option} value={i ? option : ""}>
                {option}
              </option>
            ))}
          </select>
          <TbChevronDown size={20} strokeWidth={1.8} aria-hidden="true" />
        </div>
        {reference && (
          <span id="reference">
            {t.reference} · {reference}
            <input type="hidden" name="referencia" value={reference} />
          </span>
        )}
      </div>
      <div className="question">
        <label htmlFor="idea">{t.message}</label>
        <textarea
          id="idea"
          maxLength={1500}
          rows={4}
          placeholder={t.placeholder}
          {...field("message")}
        />
        <small id="message-error" role="alert">
          {errors.message}
        </small>
      </div>
      <div className="delivery">
        <button
          type="submit"
          className="btn submit"
          disabled={pending || status === "sent"}
        >
          {pending ? t.pending : status === "sent" ? t.sent : t.submit}
          <TbSend size={21} strokeWidth={1.8} aria-hidden="true" />
        </button>
        <small>
          {t.info}{" "}
          <a
            href="https://web3forms.com/privacy"
            target="_blank"
            rel="noopener"
          >
            Web3Forms
          </a>
          .
        </small>
      </div>
      <p className="response" role="status" ref={result} tabIndex={-1}>
        {status === "sent" ? t.success : status === "error" ? t.error : null}
      </p>
    </form>
  );
}
