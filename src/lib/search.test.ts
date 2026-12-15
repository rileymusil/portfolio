import { buildSearchIndex, searchWork } from "@/lib/search";
import type { PhotoSession, VideoProject } from "@/lib/sanity/types";

const video = (over: Partial<VideoProject>): VideoProject => ({
  id: "v1",
  slug: "camp",
  number: "01",
  title: "Youth Camp",
  category: "commercial",
  embed: { platform: "youtube", id: "x" } as unknown as VideoProject["embed"],
  thumbnailUrl: null,
  badges: ["Director", "Editor"],
  description: [
    {
      _type: "block",
      _key: "a",
      children: [
        { _type: "span", _key: "b", text: "Shot over a week at the lake." },
      ],
    },
  ],
  stills: [],
  client: "North Church",
  ...over,
});

const session: PhotoSession = {
  id: "p1",
  slug: "lilly-christmas-session",
  title: "Lilly Christmas Session",
  description: "Holiday portraits in the snow.",
  category: "portraits",
  cover: {
    alt: "Lilly",
    thumbUrl: "t.jpg",
    coverUrl: "c.jpg",
    fullUrl: "f.jpg",
  },
  photos: [],
  client: "",
};

const index = buildSearchIndex(
  [
    video({}),
    video({
      id: "v2",
      slug: "spot",
      title: "Clinic Spot",
      badges: ["Camera Operator"],
      client: "Wellspring Birth Center",
      description: [],
    }),
  ],
  [session],
);

test("finds work by title, client, role and description", () => {
  expect(searchWork(index, "lilly").map((item) => item.id)).toEqual(["p1"]);
  expect(searchWork(index, "wellspring").map((item) => item.id)).toEqual([
    "v2",
  ]);
  expect(searchWork(index, "director").map((item) => item.id)).toEqual(["v1"]);
  expect(searchWork(index, "lake").map((item) => item.id)).toEqual(["v1"]);
});

test("needs every word and ignores case and punctuation", () => {
  expect(searchWork(index, "CAMERA operator!").map((item) => item.id)).toEqual([
    "v2",
  ]);
  expect(searchWork(index, "camera lilly")).toEqual([]);
  expect(searchWork(index, "   ")).toEqual([]);
});

test("links each result to its own page", () => {
  expect(searchWork(index, "lilly")[0]?.href).toBe(
    "/photography/portraits/lilly-christmas-session/",
  );
  expect(searchWork(index, "camp")[0]?.href).toBe("/video/commercial/camp/");
});

test("puts title and client matches first", () => {
  expect(searchWork(index, "commercial").map((item) => item.id)).toEqual([
    "v1",
    "v2",
  ]);
  expect(searchWork(index, "spot")[0]?.id).toBe("v2");
});
