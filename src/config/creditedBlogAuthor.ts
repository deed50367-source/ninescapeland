import { novemberBlogAuthor } from "./novemberBlogMatrix";
import { november11BlogAuthor } from "./november11BlogMatrix";
import { november18BlogAuthor } from "./november18BlogMatrix";
import { november28BlogAuthor } from "./november28BlogMatrix";
import { december03BlogAuthor } from "./december03BlogMatrix";
import { december08BlogAuthor } from "./december08BlogMatrix";
import { december13BlogAuthor } from "./december13BlogMatrix";
import { january02BlogAuthor } from "./january02BlogMatrix";

export function creditedBlogAuthor(slug: string | undefined): string | undefined {
  return january02BlogAuthor(slug) ?? december13BlogAuthor(slug) ?? december08BlogAuthor(slug) ?? december03BlogAuthor(slug) ?? november28BlogAuthor(slug) ?? november18BlogAuthor(slug) ?? november11BlogAuthor(slug) ?? novemberBlogAuthor(slug);
}