import type { SquareCatalogObject, SquareVariation } from "./booking-services";

/* Shaped like Square's SearchCatalogObjects response for this account. */
const PHOTOGRAPHY = "CAT_PHOTO";
const VIDEO = "CAT_VIDEO";
const CONSULTS = "CAT_CONSULT";

export function variation(
  id: string,
  name: string,
  ordinal: number,
  extra: Partial<NonNullable<SquareVariation["item_variation_data"]>> = {},
): SquareVariation {
  return {
    id,
    item_variation_data: {
      name,
      ordinal,
      pricing_type: "FIXED_PRICING",
      available_for_booking: true,
      ...extra,
    },
  };
}

export const catalogObjects: SquareCatalogObject[] = [
  {
    type: "ITEM",
    id: "SENIOR",
    item_data: {
      name: "Senior/Grad Session",
      product_type: "APPOINTMENTS_SERVICE",
      ecom_visibility: "VISIBLE",
      is_archived: false,
      image_ids: ["IMG_MISSING", "IMG_SENIOR"],
      categories: [{ id: PHOTOGRAPHY, ordinal: -10 }],
      description_html:
        "<p>Capture your milestone in the <strong>Greater Houston area</strong>.</p><p><strong>What&#39;s included</strong></p><ul><li><strong>Mini</strong> (45 min): about 20 images</li><li><strong>Standard</strong> (90 min): 30–50 images</li></ul><p><br></p>",
      variations: [
        variation("SENIOR_STANDARD", "Standard", 0, {
          price_money: { amount: 12000, currency: "USD" },
          service_duration: 5_400_000,
        }),
        variation("SENIOR_MINI", "Mini", 1, {
          price_money: { amount: 7500, currency: "USD" },
          service_duration: 2_700_000,
        }),
      ],
    },
  },
  {
    type: "ITEM",
    id: "EVENT",
    item_data: {
      name: "Event Coverage",
      product_type: "APPOINTMENTS_SERVICE",
      categories: [
        { id: PHOTOGRAPHY, ordinal: -5 },
        { id: VIDEO, ordinal: -5 },
      ],
      description_plaintext: "Full photo and video coverage.",
      variations: [
        variation("EVENT_2", "2 hours", 0, {
          price_money: { amount: 10000, currency: "USD" },
          service_duration: 7_200_000,
          price_description: "",
        }),
      ],
    },
  },
  {
    type: "ITEM",
    id: "CALL",
    item_data: {
      name: "Free Discovery Call",
      product_type: "APPOINTMENTS_SERVICE",
      categories: [{ id: CONSULTS }],
      variations: [
        variation("CALL_V", "Regular", 0, {
          pricing_type: "VARIABLE_PRICING",
          price_description: "Free",
          service_duration: 1_800_000,
        }),
      ],
    },
  },
  {
    type: "ITEM",
    id: "PROMO",
    item_data: {
      name: "Promo Video",
      product_type: "APPOINTMENTS_SERVICE",
      is_archived: true,
      categories: [{ id: VIDEO }],
      variations: [variation("PROMO_V", "Regular", 0)],
    },
  },
  {
    type: "ITEM",
    id: "TSHIRT",
    item_data: {
      name: "T-shirt",
      product_type: "REGULAR",
      variations: [variation("TSHIRT_V", "Regular", 0)],
    },
  },
];

export const relatedObjects: SquareCatalogObject[] = [
  {
    type: "CATEGORY",
    id: CONSULTS,
    category_data: { name: "Consults", parent_category: { ordinal: 30 } },
  },
  {
    type: "CATEGORY",
    id: VIDEO,
    category_data: { name: "Video", parent_category: { ordinal: 20 } },
  },
  {
    type: "CATEGORY",
    id: PHOTOGRAPHY,
    category_data: { name: "Photography", parent_category: { ordinal: 10 } },
  },
  {
    type: "IMAGE",
    id: "IMG_SENIOR",
    image_data: {
      url: "https://items-images-production.s3.amazonaws.com/senior.jpeg",
    },
  },
];
