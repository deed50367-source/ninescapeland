import { novemberBlogAuthor } from "./novemberBlogMatrix";
import { november11BlogAuthor } from "./november11BlogMatrix";
import { november18BlogAuthor } from "./november18BlogMatrix";
import { november28BlogAuthor } from "./november28BlogMatrix";
import { december03BlogAuthor } from "./december03BlogMatrix";

export function creditedBlogAuthor(slug: string | undefined): string | undefined {
  return december03BlogAuthor(slug) ?? november28BlogAuthor(slug) ?? november18BlogAuthor(slug) ?? november11BlogAuthor(slug) ?? novemberBlogAuthor(slug);
}