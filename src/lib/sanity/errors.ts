/* Why this exists: every failure used to be caught in the query layer and
   turned into an empty array, so the galleries rendered "No photos yet"
   whether nothing was published, the dataset had gone private, the project
   was paused, or Sanity was down. The one state a visitor could see was the
   one state that was almost never true, and there was no way to tell from the
   page which had happened. */

export class SanityUnavailableError extends Error {
  /** Short, plain cause for the console; not shown to visitors. */
  readonly detail: string;

  constructor(detail: string, options?: { cause?: unknown }) {
    super(detail, options);
    this.name = "SanityUnavailableError";
    this.detail = detail;
  }
}

export const MISSING_CONFIG_DETAIL =
  "Sanity is not configured for this build: NEXT_PUBLIC_SANITY_PROJECT_ID is empty. " +
  "On GitHub Pages it comes from the repository secret of that name.";

/* A browser fetch to Sanity fails for a handful of reasons that look identical
   from the page but need completely different fixes, so the message names them
   rather than leaving someone to guess. */
export function describeFetchFailure(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  return (
    `${message}. Common causes: this site's origin is missing from the ` +
    `project's CORS origins in sanity.io/manage, the dataset is private ` +
    `rather than public, the project is paused, or Sanity is having an incident.`
  );
}
