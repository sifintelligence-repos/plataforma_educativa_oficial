import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { DIRECTORY } from "@/lib/academy.config";
import { getSql } from "@/lib/db";

const CEO_CODE = "SIF-DIRECCION";
const ROLES = ["estudiante", "profesor", "ceo"] as const;
type Role = (typeof ROLES)[number];
const PAYMENT = ["impago", "en_revision", "verificado", "rechazado", "no_aplica"] as const;
type PaymentStatus = (typeof PAYMENT)[number];

export type IngressProfile = {
  gmail: string;
  name: string;
  role: Role;
  age: number;
  studyId: string | null;
  teaches: string | null;
  paymentStatus: PaymentStatus;
  paymentRef: string | null;
  hasDocument: boolean;
  phone: string;
  accessStatus: "pendiente" | "autorizado" | "en_clase";
};

export type IngressPerson = IngressProfile & { userId: string; accessCode: string };

export type AcademyClass = {
  id: number;
  courseId: string;
  title: string;
  body: string;
  authorGmail: string;
};

export type ExtraEvent = {
  id: number;
  title: string;
  date: string;
  time: string;
  place: string;
  detail: string;
  authorGmail: string;
};

export type IngressContact = {
  userId: string;
  gmail: string;
  name: string;
  role: Role;
};

export type DirectMessage = {
  id: number;
  fromUser: string;
  body: string;
};

export type PublishedProgram = {
  id: string;
  index: string;
  title: string;
  summary: string;
  track: string;
  level: string;
  hours: string;
  price: string;
  status: "abierta" | "pronto";
  professorName: string;
  lessons: { id: string; title: string }[];
};

export type EntryNotice = {
  id: number;
  gmail: string;
  name: string;
  phone: string;
  studyTitle: string;
  mailed: boolean;
  mailNote: string;
};

export type IngressSnapshot = {
  profile: IngressProfile | null;
  classes: AcademyClass[];
  events: ExtraEvent[];
  contacts: IngressContact[];
  people: IngressPerson[];
  programs: PublishedProgram[];
  notices: EntryNotice[];
};

type ProfileRow = {
  user_id: string;
  gmail: string;
  name: string | null;
  role: string;
  age: number;
  phone?: string | null;
  study_id: string | null;
  teaches: string | null;
  payment_status: string;
  payment_ref: string | null;
  has_document: boolean;
  password_salt?: string;
  password_hash?: string;
  access_status?: string | null;
  access_code?: string | null;
};

function asBool(value: unknown) {
  return value === true || value === "t" || value === "true" || value === 1;
}

function asRole(value: string): Role {
  if (value === "profesor" || value === "ceo" || value === "estudiante") return value;
  return "estudiante";
}

function asPayment(value: string): PaymentStatus {
  if (value === "en_revision" || value === "verificado" || value === "rechazado" || value === "no_aplica" || value === "impago") {
    return value;
  }
  return "impago";
}

function courseOk(id: string) {
  return /^[a-z0-9-]{2,48}$/.test(id);
}

function slotFor(email: string) {
  const mail = email.trim().toLowerCase();
  if (DIRECTORY.ceoGmails.some((gmail) => gmail.trim().toLowerCase() === mail)) {
    return { role: "ceo" as const, studyId: null, teaches: null, payment: "no_aplica" as const };
  }
  const staff = DIRECTORY.staff.find((row) => row.gmail.trim().toLowerCase() === mail);
  if (staff && courseOk(staff.teaches)) {
    return { role: "profesor" as const, studyId: null, teaches: staff.teaches, payment: "no_aplica" as const };
  }
  return null;
}

async function applyDirectory(userId: string) {
  const row = await ownRow(userId);
  if (!row) return;
  const slot = slotFor(row.gmail);
  if (!slot) return;
  if (row.role === slot.role && row.study_id === slot.studyId && row.teaches === slot.teaches && row.payment_status === slot.payment) {
    return;
  }
  const sql = await getSql();
  await sql`
    update ingress_profiles
    set role = ${slot.role}, study_id = ${slot.studyId}, teaches = ${slot.teaches}, payment_status = ${slot.payment}
    where user_id = ${userId}
  `;
}

function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 32).toString("hex");
  return { salt, hash };
}

function sameCode(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

async function mailCeo(subject: string, text: string) {
  const user = process.env.GMAIL_USER?.trim();
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
  const to = DIRECTORY.ceoGmails.map((gmail) => gmail.trim()).filter(Boolean);
  if (!user || !pass || to.length === 0) {
    return { mailed: false, note: "Falta GMAIL_USER y GMAIL_APP_PASSWORD" };
  }
  try {
    const nodemailer = await import("nodemailer");
    const transport = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user, pass },
    });
    await transport.sendMail({
      from: `"Campus SIF" <${user}>`,
      to: to.join(", "),
      subject,
      text,
    });
    return { mailed: true, note: "Enviado al Gmail de dirección" };
  } catch (err) {
    const message = err instanceof Error ? err.message : "No se pudo enviar";
    return { mailed: false, note: message.slice(0, 180) };
  }
}

function verifyPassword(password: string, salt: string, hash: string) {
  const next = scryptSync(password, salt, 32);
  const prev = Buffer.from(hash, "hex");
  if (prev.length !== next.length) return false;
  return timingSafeEqual(prev, next);
}

function mapProfile(row: ProfileRow): IngressProfile {
  return {
    gmail: row.gmail,
    name: row.name?.trim() || row.gmail,
    role: asRole(row.role),
    age: Number(row.age),
    studyId: row.study_id,
    teaches: row.teaches,
    paymentStatus: asPayment(row.payment_status),
    paymentRef: row.payment_ref,
    hasDocument: asBool(row.has_document),
    phone: row.phone ?? "",
    accessStatus: row.access_status === "autorizado" || row.access_status === "en_clase" ? row.access_status : "pendiente",
  };
}

async function gmailFor(userId: string) {
  const sql = await getSql();
  const rows = await sql<{ email: string; name: string | null }>`
    select email, name from "user" where id = ${userId}
  `;
  const email = rows[0]?.email?.trim().toLowerCase() ?? "";
  if (!email.includes("@")) throw new Error("Falta el correo");
  return { email, name: rows[0]?.name ?? "" };
}

async function ownRow(userId: string) {
  const sql = await getSql();
  const rows = await sql<ProfileRow>`
    select p.user_id, p.gmail, u.name, p.role, p.age, p.phone, p.study_id, p.teaches, p.payment_status, p.payment_ref,
      p.access_status, p.access_code,
      (p.document_data is not null and p.document_data <> '') as has_document,
      p.password_salt, p.password_hash
    from ingress_profiles p
    left join "user" u on u.id = p.user_id
    where p.user_id = ${userId}
  `;
  return rows[0] ?? null;
}

function canPair(me: ProfileRow, other: ProfileRow) {
  if (me.role === "ceo" || other.role === "ceo") return true;
  if (me.role === "profesor" && other.role === "estudiante") return Boolean(me.teaches) && me.teaches === other.study_id;
  if (me.role === "estudiante" && other.role === "profesor") return Boolean(other.teaches) && other.teaches === me.study_id;
  return false;
}

async function loadPrograms(): Promise<PublishedProgram[]> {
  const sql = await getSql();
  const programs = await sql<{
    id: string;
    title: string;
    summary: string;
    track: string;
    level: string;
    hours: string;
    price: string;
    status: string;
    professor_name: string;
  }>`
    select id, title, summary, track, level, hours, price, status, professor_name
    from academy_programs
    order by sort_index asc, created_at asc
  `;
  const lessons = await sql<{ id: string; program_id: string; title: string; position: number }>`
    select id, program_id, title, position from academy_lessons order by position asc
  `;
  return programs.map((program, index) => ({
    id: program.id,
    index: String(index + 1).padStart(2, "0"),
    title: program.title,
    summary: program.summary,
    track: program.track,
    level: program.level,
    hours: program.hours,
    price: program.price,
    status: program.status === "pronto" ? "pronto" : "abierta",
    professorName: program.professor_name,
    lessons: lessons
      .filter((lesson) => lesson.program_id === program.id)
      .map((lesson) => ({ id: lesson.id, title: lesson.title })),
  }));
}

export const getIngress = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<IngressSnapshot> => {
    await applyDirectory(context.userId);
    const sql = await getSql();
    const programs = await loadPrograms();
    const mine = await ownRow(context.userId);
    if (!mine) return { profile: null, classes: [], events: [], contacts: [], people: [], programs, notices: [] };

    const classes = await sql<{ id: number; course_id: string; title: string; body: string; gmail: string }>`
      select c.id, c.course_id, c.title, c.body, p.gmail
      from academy_classes c
      join ingress_profiles p on p.user_id = c.author_id
      order by c.id desc
    `;
    const events = await sql<{
      id: number;
      title: string;
      event_date: string;
      event_time: string;
      place: string;
      detail: string;
      gmail: string;
    }>`
      select e.id, e.title, e.event_date, e.event_time, e.place, e.detail, p.gmail
      from academy_events e
      join ingress_profiles p on p.user_id = e.author_id
      order by e.event_date asc, e.id asc
    `;

    let contacts: ProfileRow[] = [];
    if (mine.role === "ceo") {
      contacts = await sql<ProfileRow>`
        select p.user_id, p.gmail, u.name, p.role, p.age, p.study_id, p.teaches, p.payment_status, p.payment_ref,
          (p.document_data is not null and p.document_data <> '') as has_document
        from ingress_profiles p
        left join "user" u on u.id = p.user_id
        where p.user_id <> ${context.userId}
        order by p.gmail asc
      `;
    } else if (mine.role === "profesor" && mine.teaches) {
      contacts = await sql<ProfileRow>`
        select p.user_id, p.gmail, u.name, p.role, p.age, p.study_id, p.teaches, p.payment_status, p.payment_ref,
          (p.document_data is not null and p.document_data <> '') as has_document
        from ingress_profiles p
        left join "user" u on u.id = p.user_id
        where p.role = 'estudiante' and p.study_id = ${mine.teaches}
        order by p.gmail asc
      `;
    } else if (mine.role === "estudiante" && mine.study_id) {
      contacts = await sql<ProfileRow>`
        select p.user_id, p.gmail, u.name, p.role, p.age, p.study_id, p.teaches, p.payment_status, p.payment_ref,
          false as has_document
        from ingress_profiles p
        left join "user" u on u.id = p.user_id
        where p.role = 'profesor' and p.teaches = ${mine.study_id}
        order by p.gmail asc
      `;
    }

    const people =
      mine.role === "ceo"
        ? await sql<ProfileRow>`
            select p.user_id, p.gmail, u.name, p.role, p.age, p.phone, p.study_id, p.teaches, p.payment_status, p.payment_ref,
              p.access_status, p.access_code,
              (p.document_data is not null and p.document_data <> '') as has_document
            from ingress_profiles p
            left join "user" u on u.id = p.user_id
            order by p.created_at asc
          `
        : [];

    return {
      profile: mapProfile(mine),
      classes: classes.map((row) => ({
        id: Number(row.id),
        courseId: row.course_id,
        title: row.title,
        body: row.body,
        authorGmail: row.gmail,
      })),
      events: events.map((row) => ({
        id: Number(row.id),
        title: row.title,
        date: row.event_date,
        time: row.event_time,
        place: row.place,
        detail: row.detail,
        authorGmail: row.gmail,
      })),
      contacts: contacts.map((row) => ({
        userId: row.user_id,
        gmail: row.gmail,
        name: row.name?.trim() || row.gmail,
        role: asRole(row.role),
      })),
      people: people.map((row) => ({
        userId: row.user_id,
        ...mapProfile(row),
        accessCode: row.access_code ?? "",
      })),
      programs,
      notices:
        mine.role === "ceo"
          ? (
              await sql<{
                id: number;
                gmail: string;
                person_name: string;
                phone: string;
                study_title: string;
                mailed: boolean;
                mail_note: string;
              }>`
                select id, gmail, person_name, phone, study_title, mailed, mail_note
                from entry_notices
                order by id desc
                limit 20
              `
            ).map((row) => ({
              id: Number(row.id),
              gmail: row.gmail,
              name: row.person_name,
              phone: row.phone,
              studyTitle: row.study_title,
              mailed: asBool(row.mailed),
              mailNote: row.mail_note,
            }))
          : [],
    };
  });

export const openCampus = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql<{ email: string }>`select email from "user" where id = ${context.userId}`;
    const email = rows[0]?.email?.trim().toLowerCase() ?? "";
    if (!email.includes("@")) throw new Error("Falta el correo");
    const existing = await ownRow(context.userId);
    const slot = slotFor(email);
    const role = slot?.role ?? (existing ? asRole(existing.role) : "estudiante");
    if (!existing) {
      const { salt, hash } = hashPassword("ingreso");
      await sql`
        insert into ingress_profiles (
          user_id, gmail, role, age, phone, study_id, teaches, paid_claim, payment_status, password_salt, password_hash, access_status
        ) values (
          ${context.userId}, ${email}, ${role}, ${0}, ${""}, ${null}, ${slot?.teaches ?? null},
          ${"no"}, ${slot?.payment ?? "impago"}, ${salt}, ${hash}, ${"en_clase"}
        )
      `;
    } else if (existing.access_status !== "en_clase") {
      await sql`update ingress_profiles set access_status = 'en_clase' where user_id = ${context.userId}`;
    }
    await applyDirectory(context.userId);
    return { ok: true as const };
  });

export const saveIntake = createServerFn({ method: "POST" })
  .validator((input: { gmail?: string; phone?: string; age?: number; studyId?: string }) => {
    const gmail = String(input?.gmail ?? "").trim().toLowerCase();
    const phone = String(input?.phone ?? "").replace(/[^\d+]/g, "").slice(0, 20);
    const age = Number(input?.age);
    const studyId = String(input?.studyId ?? "").trim();
    if (!gmail.endsWith("@gmail.com")) throw new Error("Tiene que ser un Gmail");
    if (phone.length < 8) throw new Error("Falta el teléfono");
    if (!Number.isInteger(age) || age < 10 || age > 99) throw new Error("La edad va de 10 a 99");
    return { gmail, phone, age, studyId };
  })
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const { email } = await gmailFor(context.userId);
    if (data.gmail !== email) throw new Error("Usá el Gmail con el que creaste la cuenta");
    const programs = await loadPrograms();
    const existing = await ownRow(context.userId);
    const slot = slotFor(email);
    const role = slot?.role ?? (existing ? asRole(existing.role) : "estudiante");
    if (role === "estudiante") {
      if (programs.length === 0) throw new Error("El equipo todavía no cargó programas");
      if (!programs.some((program) => program.id === data.studyId)) throw new Error("Elegí qué vas a estudiar");
    }
    const studyId = role === "estudiante" ? data.studyId : null;
    const sql = await getSql();
    if (existing) {
      await sql`
        update ingress_profiles
        set phone = ${data.phone}, age = ${data.age}, gmail = ${email}, study_id = ${studyId}
        where user_id = ${context.userId}
      `;
    } else {
      const { salt, hash } = hashPassword("ingreso");
      await sql`
        insert into ingress_profiles (
          user_id, gmail, role, age, phone, study_id, teaches, paid_claim, payment_status, password_salt, password_hash, access_status
        ) values (
          ${context.userId}, ${email}, ${role}, ${data.age}, ${data.phone}, ${studyId}, ${slot?.teaches ?? null},
          ${"no"}, ${slot?.payment ?? "impago"}, ${salt}, ${hash}, ${role === "estudiante" ? "pendiente" : "en_clase"}
        )
      `;
    }
    await applyDirectory(context.userId);
    if (role === "estudiante") {
      const prior = await sql<{ id: number }>`select id from entry_notices where user_id = ${context.userId} limit 1`;
      if (!prior[0]) {
        const who = await gmailFor(context.userId);
        const study = programs.find((program) => program.id === studyId)?.title ?? "";
        const mail = await mailCeo(
          "SIF · alguien quiere entrar",
          [
            `${who.name || email} pidió entrar al campus.`,
            `Gmail: ${email}`,
            `Teléfono: ${data.phone}`,
            `Edad: ${data.age}`,
            `Programa: ${study || "sin programa"}`,
            "",
            "En Dirección, autorizá el ingreso y pegá el código único que te dé quien maneja la plataforma.",
            "Con ese código la persona entra a su clase.",
          ].join("\n"),
        );
        await sql`
          insert into entry_notices (user_id, gmail, person_name, phone, study_title, mailed, mail_note)
          values (${context.userId}, ${email}, ${who.name || email}, ${data.phone}, ${study}, ${mail.mailed}, ${mail.note})
        `;
      }
    }
    return { ok: true as const };
  });

export const authorizeEntry = createServerFn({ method: "POST" })
  .validator((input: { userId?: string; code?: string }) => {
    const userId = String(input?.userId ?? "");
    const code = String(input?.code ?? "").trim().toUpperCase().replace(/\s/g, "");
    if (!userId) throw new Error("Falta la persona");
    if (!/^[A-Z0-9-]{6,24}$/.test(code)) throw new Error("El código tiene que tener entre 6 y 24 letras o números");
    return { userId, code };
  })
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const mine = await ownRow(context.userId);
    if (mine?.role !== "ceo") throw new Error("Solo dirección autoriza");
    const target = await ownRow(data.userId);
    if (!target || asRole(target.role) !== "estudiante") throw new Error("Esa cuenta no es de un estudiante");
    const sql = await getSql();
    await sql`
      update ingress_profiles
      set access_status = 'autorizado', access_code = ${data.code}
      where user_id = ${data.userId}
    `;
    return { ok: true as const };
  });

export const redeemAccess = createServerFn({ method: "POST" })
  .validator((input: { code?: string }) => {
    const code = String(input?.code ?? "").trim().toUpperCase().replace(/\s/g, "");
    if (!/^[A-Z0-9-]{6,24}$/.test(code)) throw new Error("El código no tiene el formato");
    return { code };
  })
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const mine = await ownRow(context.userId);
    if (!mine || asRole(mine.role) !== "estudiante") throw new Error("No corresponde");
    if (mine.access_status === "en_clase") return { ok: true as const };
    if (mine.access_status !== "autorizado" || !mine.access_code) throw new Error("Dirección todavía no autorizó tu ingreso");
    if (!sameCode(data.code, mine.access_code.toUpperCase())) throw new Error("Ese código no es el de tu clase");
    const sql = await getSql();
    await sql`
      update ingress_profiles
      set access_status = 'en_clase'
      where user_id = ${context.userId}
    `;
    return { ok: true as const };
  });

export const publishProgram = createServerFn({ method: "POST" })
  .validator((input: { title?: string; summary?: string; track?: string; level?: string; hours?: string; price?: string; professorName?: string; lessons?: string }) => {
    const title = String(input?.title ?? "").trim().slice(0, 120);
    const lessons = String(input?.lessons ?? "")
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 40);
    if (title.length < 3) throw new Error("Falta el nombre del programa");
    if (lessons.length === 0) throw new Error("Cargá al menos una lección");
    return {
      title,
      summary: String(input?.summary ?? "").trim().slice(0, 400),
      track: String(input?.track ?? "").trim().slice(0, 60),
      level: String(input?.level ?? "").trim().slice(0, 60),
      hours: String(input?.hours ?? "").trim().slice(0, 40),
      price: String(input?.price ?? "").trim().slice(0, 40),
      professorName: String(input?.professorName ?? "").trim().slice(0, 80),
      lessons,
    };
  })
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const mine = await ownRow(context.userId);
    if (mine?.role !== "ceo") throw new Error("Solo dirección publica programas");
    const id = `${data.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "programa"}-${randomBytes(2).toString("hex")}`;
    const sql = await getSql();
    const count = await sql<{ n: number }>`select count(*)::int as n from academy_programs`;
    await sql`
      insert into academy_programs (id, title, summary, track, level, hours, price, professor_name, sort_index)
      values (${id}, ${data.title}, ${data.summary}, ${data.track}, ${data.level}, ${data.hours}, ${data.price}, ${data.professorName}, ${Number(count[0]?.n ?? 0)})
    `;
    for (const [index, title] of data.lessons.entries()) {
      await sql`
        insert into academy_lessons (id, program_id, title, position)
        values (${`${id}-${index + 1}`}, ${id}, ${title}, ${index + 1})
      `;
    }
    return { ok: true as const };
  });

export const confirmEntry = createServerFn({ method: "POST" })
  .validator((input: { code?: string }) => {
    const code = String(input?.code ?? "").trim();
    const dev = process.env.NODE_ENV !== "production";
    if (!dev && (code.length < 4 || code.length > 12 || !/^[a-zA-Z0-9]+$/.test(code))) {
      throw new Error("El código tiene de 4 a 12 letras o números");
    }
    return { code: code || "dev" };
  })
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const existing = await ownRow(context.userId);
    if (existing) {
      await applyDirectory(context.userId);
      return { ok: true as const };
    }
    const { email } = await gmailFor(context.userId);
    const slot = slotFor(email);
    const studyId = slot ? slot.studyId : DIRECTORY.defaultStudyId;
    const { salt, hash } = hashPassword(data.code);
    const sql = await getSql();
    await sql`
      insert into ingress_profiles (
        user_id, gmail, role, age, study_id, teaches, paid_claim, payment_ref, payment_status,
        document_name, document_data, password_salt, password_hash
      ) values (
        ${context.userId},
        ${email},
        ${slot?.role ?? "estudiante"},
        ${0},
        ${slot ? studyId : DIRECTORY.defaultStudyId},
        ${slot?.teaches ?? null},
        ${"no"},
        ${null},
        ${slot?.payment ?? "impago"},
        ${null},
        ${null},
        ${salt},
        ${hash}
      )
    `;
    return { ok: true as const };
  });

export const saveIngress = createServerFn({ method: "POST" })
  .validator((input: {
    role?: string;
    age?: number;
    studyId?: string;
    teaches?: string;
    paid?: boolean;
    paymentRef?: string;
    documentData?: string;
    documentName?: string;
    masterPassword?: string;
    ceoCode?: string;
  }) => {
    const role = String(input?.role ?? "");
    if (!ROLES.includes(role as Role)) throw new Error("Rol desconocido");
    const age = Number(input?.age);
    if (!Number.isInteger(age) || age < 10 || age > 99) throw new Error("Edad fuera de rango");
    const masterPassword = String(input?.masterPassword ?? "");
    if (masterPassword.length < 8 || masterPassword.length > 80) throw new Error("La contraseña maestra es corta");
    const studyId = String(input?.studyId ?? "");
    const teaches = String(input?.teaches ?? "");
    const paymentRef = String(input?.paymentRef ?? "").trim().slice(0, 80);
    const documentData = String(input?.documentData ?? "");
    const documentName = String(input?.documentName ?? "").slice(0, 120);
    if (documentData.length > 1_400_000) throw new Error("La foto es demasiado pesada");
    if (documentData && !/^data:image\/(jpeg|jpg|png|webp);base64,/.test(documentData)) {
      throw new Error("La foto tiene que ser JPG, PNG o WebP");
    }
    return {
      role: role as Role,
      age,
      studyId,
      teaches,
      paid: Boolean(input?.paid),
      paymentRef,
      documentData,
      documentName,
      masterPassword,
      ceoCode: String(input?.ceoCode ?? ""),
    };
  })
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const existing = await ownRow(context.userId);
    if (existing) throw new Error("El ingreso ya está hecho");
    const { email } = await gmailFor(context.userId);
    if (data.role === "ceo" && data.ceoCode !== CEO_CODE) throw new Error("Clave de dirección incorrecta");
    if ((data.role === "estudiante" || data.role === "profesor") && !data.documentData) {
      throw new Error("Falta la foto del documento");
    }
    if (data.role === "estudiante" && !courseOk(data.studyId)) throw new Error("Elegí un programa");
    if (data.role === "profesor" && !courseOk(data.teaches)) throw new Error("Elegí la materia");
    if (data.role === "estudiante" && data.paid && data.paymentRef.length < 4) {
      throw new Error("Falta el número de comprobante");
    }
    const paymentStatus: PaymentStatus =
      data.role === "estudiante" ? (data.paid ? "en_revision" : "impago") : "no_aplica";
    const { salt, hash } = hashPassword(data.masterPassword);
    const sql = await getSql();
    await sql`
      insert into ingress_profiles (
        user_id, gmail, role, age, study_id, teaches, paid_claim, payment_ref, payment_status,
        document_name, document_data, password_salt, password_hash
      ) values (
        ${context.userId},
        ${email},
        ${data.role},
        ${data.age},
        ${data.role === "estudiante" ? data.studyId : null},
        ${data.role === "profesor" ? data.teaches : null},
        ${data.role === "estudiante" && data.paid ? "si" : "no"},
        ${data.role === "estudiante" && data.paid ? data.paymentRef : null},
        ${paymentStatus},
        ${data.documentName || null},
        ${data.documentData || null},
        ${salt},
        ${hash}
      )
    `;
    return { ok: true as const };
  });

export const checkMaster = createServerFn({ method: "POST" })
  .validator((input: { password?: string }) => {
    const password = String(input?.password ?? "");
    if (password.length < 8 || password.length > 80) throw new Error("Clave inválida");
    return { password };
  })
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const row = await ownRow(context.userId);
    if (!row?.password_salt || !row.password_hash) return { ok: false as const };
    return { ok: verifyPassword(data.password, row.password_salt, row.password_hash) };
  });

export const declarePayment = createServerFn({ method: "POST" })
  .validator((input: { paymentRef?: string }) => {
    const paymentRef = String(input?.paymentRef ?? "").trim().slice(0, 80);
    if (paymentRef.length < 4) throw new Error("Falta el comprobante");
    return { paymentRef };
  })
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const row = await ownRow(context.userId);
    if (!row || row.role !== "estudiante") throw new Error("No corresponde");
    if (row.payment_status === "verificado") return { ok: true as const };
    const sql = await getSql();
    await sql`
      update ingress_profiles
      set paid_claim = 'si', payment_ref = ${data.paymentRef}, payment_status = 'en_revision'
      where user_id = ${context.userId}
    `;
    return { ok: true as const };
  });

export const adminUpdatePerson = createServerFn({ method: "POST" })
  .validator((input: { userId?: string; role?: string; courseId?: string }) => {
    const userId = String(input?.userId ?? "");
    const role = String(input?.role ?? "");
    const courseId = String(input?.courseId ?? "");
    if (!userId || !ROLES.includes(role as Role)) throw new Error("Cambio inválido");
    if ((role === "estudiante" || role === "profesor") && !courseOk(courseId)) throw new Error("Elegí un programa");
    return { userId, role: role as Role, courseId };
  })
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const mine = await ownRow(context.userId);
    if (mine?.role !== "ceo") throw new Error("Solo dirección");
    if (data.userId === context.userId) throw new Error("Tu cuenta de CEO no se cambia desde acá");
    const target = await ownRow(data.userId);
    if (!target) throw new Error("Esa persona no está en la academia");
    if (slotFor(target.gmail)) throw new Error("Esa cuenta la fija el archivo de configuración");
    const studyId = data.role === "estudiante" ? data.courseId : null;
    const teaches = data.role === "profesor" ? data.courseId : null;
    const payment = data.role === "estudiante" ? (target.payment_status === "no_aplica" ? "impago" : target.payment_status) : "no_aplica";
    const sql = await getSql();
    if (data.role !== "ceo") {
      const known = await sql<{ id: string }>`select id from academy_programs where id = ${data.courseId}`;
      if (!known[0]) throw new Error("Ese programa no está publicado");
    }
    await sql`
      update ingress_profiles
      set role = ${data.role}, study_id = ${studyId}, teaches = ${teaches}, payment_status = ${payment}
      where user_id = ${data.userId}
    `;
    return { ok: true as const };
  });

export const reviewPayment = createServerFn({ method: "POST" })
  .validator((input: { userId?: string; status?: string }) => {
    const userId = String(input?.userId ?? "");
    const status = String(input?.status ?? "");
    if (!userId || (status !== "verificado" && status !== "rechazado")) throw new Error("Revisión inválida");
    return { userId, status: status as "verificado" | "rechazado" };
  })
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const mine = await ownRow(context.userId);
    if (mine?.role !== "ceo") throw new Error("Solo dirección");
    const sql = await getSql();
    await sql`
      update ingress_profiles
      set payment_status = ${data.status}
      where user_id = ${data.userId} and role = 'estudiante'
    `;
    return { ok: true as const };
  });

export const readDocument = createServerFn({ method: "POST" })
  .validator((input: { userId?: string }) => {
    const userId = String(input?.userId ?? "");
    if (!userId) throw new Error("Falta la persona");
    return { userId };
  })
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const mine = await ownRow(context.userId);
    if (mine?.role !== "ceo") throw new Error("Solo dirección");
    const sql = await getSql();
    const rows = await sql<{ document_name: string | null; document_data: string | null }>`
      select document_name, document_data from ingress_profiles where user_id = ${data.userId}
    `;
    const dataUrl = rows[0]?.document_data ?? "";
    if (!dataUrl.startsWith("data:image/")) return { name: "", dataUrl: "" };
    return { name: rows[0]?.document_name ?? "documento", dataUrl };
  });

export const addClass = createServerFn({ method: "POST" })
  .validator((input: { courseId?: string; title?: string; body?: string }) => {
    const courseId = String(input?.courseId ?? "");
    const title = String(input?.title ?? "").trim().slice(0, 120);
    const body = String(input?.body ?? "").trim().slice(0, 2000);
    if (!courseId || title.length < 3 || body.length < 3) throw new Error("Clase incompleta");
    return { courseId, title, body };
  })
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const mine = await ownRow(context.userId);
    if (!mine || (mine.role !== "profesor" && mine.role !== "ceo")) throw new Error("Sin permiso");
    if (mine.role === "profesor" && mine.teaches !== data.courseId) throw new Error("Esa materia no es tuya");
    const sql = await getSql();
    const known = await sql<{ id: string }>`select id from academy_programs where id = ${data.courseId}`;
    if (!known[0]) throw new Error("Ese programa no está publicado");
    await sql`
      insert into academy_classes (author_id, course_id, title, body)
      values (${context.userId}, ${data.courseId}, ${data.title}, ${data.body})
    `;
    return { ok: true as const };
  });

export const addAcademyEvent = createServerFn({ method: "POST" })
  .validator((input: { title?: string; date?: string; time?: string; place?: string; detail?: string }) => {
    const title = String(input?.title ?? "").trim().slice(0, 120);
    const date = String(input?.date ?? "");
    const time = String(input?.time ?? "").trim().slice(0, 8);
    const place = String(input?.place ?? "").trim().slice(0, 80);
    const detail = String(input?.detail ?? "").trim().slice(0, 400);
    if (title.length < 3 || !/^\d{4}-\d{2}-\d{2}$/.test(date) || time.length < 4 || place.length < 2) {
      throw new Error("Evento incompleto");
    }
    return { title, date, time, place, detail };
  })
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const mine = await ownRow(context.userId);
    if (!mine || (mine.role !== "profesor" && mine.role !== "ceo")) throw new Error("Sin permiso");
    const sql = await getSql();
    await sql`
      insert into academy_events (author_id, title, event_date, event_time, place, detail)
      values (${context.userId}, ${data.title}, ${data.date}, ${data.time}, ${data.place}, ${data.detail})
    `;
    return { ok: true as const };
  });

export const loadThread = createServerFn({ method: "POST" })
  .validator((input: { userId?: string }) => {
    const userId = String(input?.userId ?? "");
    if (!userId) throw new Error("Falta la persona");
    return { userId };
  })
  .middleware([authMiddleware])
  .handler(async ({ context, data }): Promise<DirectMessage[]> => {
    const mine = await ownRow(context.userId);
    const other = await ownRow(data.userId);
    if (!mine || !other || !canPair(mine, other)) throw new Error("Sin permiso");
    const sql = await getSql();
    const rows = await sql<{ id: number; from_user: string; body: string }>`
      select id, from_user, body from direct_messages
      where (from_user = ${context.userId} and to_user = ${data.userId})
         or (from_user = ${data.userId} and to_user = ${context.userId})
      order by id asc
    `;
    return rows.map((row) => ({ id: Number(row.id), fromUser: row.from_user, body: row.body }));
  });

export const sendDirect = createServerFn({ method: "POST" })
  .validator((input: { userId?: string; body?: string }) => {
    const userId = String(input?.userId ?? "");
    const body = String(input?.body ?? "").trim().slice(0, 800);
    if (!userId || body.length < 1) throw new Error("Mensaje vacío");
    return { userId, body };
  })
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const mine = await ownRow(context.userId);
    const other = await ownRow(data.userId);
    if (!mine || !other || !canPair(mine, other)) throw new Error("Sin permiso");
    const sql = await getSql();
    await sql`
      insert into direct_messages (from_user, to_user, body)
      values (${context.userId}, ${data.userId}, ${data.body})
    `;
    return { ok: true as const };
  });
