import { EmailTemplate } from "@/components/EmailTemplate";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY_MUNICIPALIDAD);

// Límites para que el endpoint no acepte cualquier cosa
// (lo usan el formulario de Contacto y el de Rentas).
const LIMITS = { email: 254, name: 120, subject: 150, content: 5000 };
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const clean = (value, max) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Solicitud inválida" }, { status: 400 });
  }

  // Campo trampa (honeypot): invisible para personas, los bots que rellenan
  // todos los campos lo completan. Se responde 200 para no darles pistas,
  // pero no se envía nada.
  if (clean(body?.website, 200)) {
    return Response.json({ id: null }, { status: 200 });
  }

  const email = clean(body?.email, LIMITS.email);
  const name = clean(body?.name, LIMITS.name);
  // Sin saltos de línea en el asunto (evita inyección de encabezados).
  const subject = clean(body?.subject, LIMITS.subject).replace(/[\r\n]+/g, " ");
  const content = clean(body?.content, LIMITS.content);

  if (!EMAIL_RE.test(email) || !name || !subject || !content) {
    return Response.json(
      { error: "Faltan datos o el correo no es válido" },
      { status: 400 },
    );
  }

  try {
    const { data, error } = await resend.emails.send({
      from: "Municipalidad de Alberti <onboarding@resend.dev>",
      to: ["mailmunicipalidaddealberti@gmail.com"],
      replyTo: email,
      subject,
      react: (
        <EmailTemplate
          email={email}
          name={name}
          subject={subject}
          content={content}
        />
      ),
    });

    if (error) {
      console.error("Resend error:", error);
      return Response.json(
        { error: "No se pudo enviar el mensaje" },
        { status: 502 },
      );
    }

    return Response.json({ id: data?.id }, { status: 200 });
  } catch (error) {
    // El detalle queda en los logs; al cliente no se le filtra.
    console.error("API error:", error);
    return Response.json(
      { error: "No se pudo enviar el mensaje" },
      { status: 500 },
    );
  }
}
