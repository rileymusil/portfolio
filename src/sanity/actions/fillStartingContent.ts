import { useState } from "react";
import {
  useClient,
  type DocumentActionComponent,
  type SanityClient,
} from "sanity";
import { sanityEnv } from "@/lib/sanity/env";
import { gearStarterList } from "@/lib/sanity/map-gear";
import { HOME_PAGE_ID } from "@/sanity/schemaTypes/homePage";

/* One-time helper on the About Page: copies the content the site currently
   shows by default (press entry, chapter cards with Riley's starting photos,
   Right now card, homepage slides) into the Studio fields, so it can be edited
   there instead of retyped. It only fills fields that are empty, and it writes
   to drafts, so nothing goes live until Publish is pressed. */

const PORKYS_PUB_ASSET =
  "image-ed8833131dcb9e80484d44f8a040f166923ea46a-2400x1600-jpg";
const ATM_FRAME = "https://i.ytimg.com/vi/MwKyvmDNaXw/maxresdefault.jpg";

function key(): string {
  return Math.random().toString(36).slice(2, 12);
}

async function uploadFrom(
  client: SanityClient,
  url: string,
  alt: string,
): Promise<Record<string, unknown> | undefined> {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const blob = await response.blob();
    const filename = url.split("/").pop() ?? "image.jpg";
    const asset = await client.assets.upload("image", blob, { filename });
    return {
      _type: "image",
      alt,
      asset: { _type: "reference", _ref: asset._id },
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error(`Couldn't copy ${url}: ${message}`);
    return undefined;
  }
}

function isEmpty(value: unknown): boolean {
  return !Array.isArray(value) || value.length === 0;
}

async function ensureDraft(
  client: SanityClient,
  id: string,
  type: string,
): Promise<Record<string, unknown>> {
  const draftId = `drafts.${id}`;
  const [draft, published] = await Promise.all([
    client.getDocument(draftId),
    client.getDocument(id),
  ]);
  if (draft) {
    return draft;
  }
  const base = published ?? { _type: type };
  const { _rev, _createdAt, _updatedAt, ...rest } = base as Record<
    string,
    unknown
  >;
  void _rev;
  void _createdAt;
  void _updatedAt;
  return client.create({ ...rest, _id: draftId, _type: type });
}

async function fillAbout(client: SanityClient): Promise<string[]> {
  const doc = await ensureDraft(client, "aboutPage", "aboutPage");
  const origin = window.location.origin;
  const filled: string[] = [];
  const set: Record<string, unknown> = {};

  if (isEmpty(doc.press)) {
    set.press = [
      {
        _key: key(),
        _type: "pressItem",
        outlet: "Community Impact",
        headline: "Local photography to debut in Caney Pines Convention Center",
        date: "2026-12-09",
        featured: true,
        url: "https://communityimpact.com/new-caney-porter/development/local-photography-to-debut-in-caney-pines-convention-center/",
        summary:
          "I'm one of 14 local photographers with work on permanent display at the new Caney Pines Convention Center.",
      },
    ];
    filled.push("Press");
  }

  if (isEmpty(doc.chapters)) {
    const [church, lsc, kosmin, atm] = await Promise.all([
      uploadFrom(
        client,
        `${origin}/AboutPage1.jpg`,
        "Stand-in photo: Riley Musil holding a camera outdoors. A photo from the North Central Church years will replace it.",
      ),
      uploadFrom(
        client,
        `${origin}/EVENT.jpg`,
        "Students working at computers during a Lone Star College event",
      ),
      uploadFrom(
        client,
        `${origin}/AboutPage2.jpg`,
        "Riley Musil shooting with a camera",
      ),
      uploadFrom(
        client,
        ATM_FRAME,
        "Still from the Association of Texas Midwives training program video",
      ),
    ]);
    set.chapters = [
      {
        _key: key(),
        _type: "chapter",
        title: "Media internship",
        organization: "North Central Church",
        startDate: "2021-03-01",
        endDate: "2024-07-01",
        text: "My media internship at North Central Church is where it started. Filming and editing for the church is what got me into creating, especially video.",
        ...(church ? { image: church } : {}),
      },
      {
        _key: key(),
        _type: "chapter",
        title: "Associate's degree",
        organization: "Lone Star College Kingwood",
        endDate: "2026-05-01",
        text: "I graduated in May 2026 with my associate's in Visual Communication and Film and Video. It was a big journey and I learned a lot.",
        ...(lsc ? { image: lsc } : {}),
      },
      {
        _key: key(),
        _type: "chapter",
        title: "Photographer and media",
        organization: "Kosmin Media Group (Kingwood.com)",
        startDate: "2026-06-01",
        text: "I shoot photos and video for Kosmin Media Group serving as their Multi-Media Content and Community Strategist.",
        ...(kosmin ? { image: kosmin } : {}),
      },
      {
        _key: key(),
        _type: "chapter",
        title: "Freelance",
        organization: "Association of Texas Midwives contract",
        startDate: "2026-01-01",
        text: "My contract with the Association of Texas Midwives was a big turning point, and my personal favorite project to date.",
        link: { label: "Watch the ATM videos", href: "/video/commercial/" },
        ...(atm ? { image: atm } : {}),
      },
    ];
    filled.push("Chapters");
  }

  const rightNow = (doc.rightNow ?? {}) as Record<string, unknown>;
  if (!rightNow.text && isEmpty(rightNow.roles)) {
    const image = await uploadFrom(
      client,
      `${origin}/exhibit/caney-pines-lake-triptych.jpg`,
      "Riley Musil beside his three panels at Caney Pines Convention Center",
    );
    set.rightNow = {
      text: "Along with The Kosmin Media Group, I'm also working as:",
      roles: [
        "Marketing Strategist at PolyTrackers",
        "Media Director at Wellspring Birth Center",
        "On the communications team for STX Network Royal Rangers",
      ],
      ...(image ? { image } : {}),
    };
    filled.push("Right Now");
  }

  if (Object.keys(set).length) {
    await client.patch(String(doc._id)).set(set).commit();
  }
  return filled;
}

async function fillHome(client: SanityClient): Promise<string[]> {
  const doc = await ensureDraft(client, HOME_PAGE_ID, "homePage");
  if (!isEmpty(doc.slides)) {
    return [];
  }
  const atm = await uploadFrom(
    client,
    ATM_FRAME,
    "Still from the Association of Texas Midwives training program video",
  );
  await client
    .patch(String(doc._id))
    .set({
      slides: [
        {
          _key: key(),
          _type: "slide",
          tag: "New Project",
          headline: "About the ATM Midwifery Training Program",
          text: "A promo video I made for the Association of Texas Midwives.",
          buttonLabel: "Watch",
          buttonHref: "/video/commercial/",
          ...(atm ? { image: atm } : {}),
        },
        {
          _key: key(),
          _type: "slide",
          tag: "Photography",
          headline: "World Cup at Porky's Pub",
          text: "Photos I took during the 2026 World Cup at Porky's Pub.",
          buttonLabel: "View gallery",
          buttonHref: "/photography/creative/porky-s-pub/",
          image: {
            _type: "image",
            alt: "Porky's Pub during a World Cup match, with supercars on display above the crowd",
            asset: { _type: "reference", _ref: PORKYS_PUB_ASSET },
          },
        },
      ],
    })
    .commit();
  return ["Homepage slides"];
}

/* Adds Riley's gear list to Gear Collection as drafts, only while it has no
   items at all (published or draft). */
async function fillGear(client: SanityClient): Promise<string[]> {
  const existing = await client.fetch<number>('count(*[_type == "gearItem"])');
  if (existing > 0) {
    return [];
  }
  const origin = window.location.origin;
  const photos = await Promise.all(
    gearStarterList.map((item) =>
      item.image
        ? uploadFrom(client, `${origin}${item.image}`, item.name)
        : Promise.resolve(undefined),
    ),
  );
  const transaction = client.transaction();
  gearStarterList.forEach((item, index) => {
    const photo = photos[index];
    transaction.create({
      _id: `drafts.gear-starter-${index + 1}`,
      _type: "gearItem",
      name: item.name,
      category: item.category,
      specs: item.specs,
      order: (index + 1) * 10,
      ...(photo ? { photo } : {}),
    });
  });
  await transaction.commit();
  return ["Gear collection"];
}

export const FillStartingContentAction: DocumentActionComponent = (props) => {
  const client = useClient({ apiVersion: sanityEnv.apiVersion });
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const doc = (props.draft ?? props.published ?? {}) as Record<string, unknown>;
  /* Only offered while the chapters are still empty. */
  if (!isEmpty(doc.chapters) && !message) {
    return null;
  }

  return {
    label: busy ? "Filling in..." : "Fill in starting content",
    title:
      "Copy the content the site shows by default into these fields so you can edit it here. Only empty fields are filled.",
    disabled: busy,
    onHandle: () => {
      setBusy(true);
      Promise.all([fillAbout(client), fillHome(client), fillGear(client)])
        .then(([about, home, gear]) => {
          const filled = [...about, ...home, ...gear];
          setMessage(
            filled.length
              ? `Filled in: ${filled.join(", ")}. Check them, then press Publish on the About Page, the Homepage and each gear item.`
              : "Nothing to fill in. Those fields already have content.",
          );
        })
        .catch((error: unknown) => {
          const text = error instanceof Error ? error.message : "Unknown error";
          setMessage(`Couldn't fill in the content: ${text}`);
        })
        .finally(() => setBusy(false));
    },
    dialog: message
      ? {
          type: "dialog",
          header: "Starting content",
          content: message,
          onClose: () => {
            setMessage(null);
            props.onComplete();
          },
        }
      : undefined,
  };
};
