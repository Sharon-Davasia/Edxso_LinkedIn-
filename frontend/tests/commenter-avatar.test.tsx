import assert from "node:assert/strict";
import { test } from "node:test";
import { renderToStaticMarkup } from "react-dom/server";
import type { Source } from "../app/api-client";
import { CommenterAvatar, ProfilePhotos } from "../app/CommenterAvatar";

const person = { id: "commenter-1", display_name: "Test Person" };
const renderAvatar = (source: Source, commenter = person) =>
  renderToStaticMarkup(<CommenterAvatar person={commenter} source={source} />);

test("the labeled avatar is an illustration determined by the commenter ID alone", () => {
  const avatar = renderAvatar("LABELED_TEST_DATASET");
  assert.equal(avatar, renderAvatar("LABELED_TEST_DATASET"));
  assert.equal(avatar, renderAvatar("LABELED_TEST_DATASET", { ...person, display_name: "Another Name" }));
  assert.match(avatar, /aria-label="Illustrated placeholder avatar"/);
  assert.match(avatar, /<title>Illustrated placeholder<\/title>/);
  assert.doesNotMatch(avatar, /<text\b/);
});

test("different labeled commenter IDs produce varied illustrations", () => {
  const avatars = Array.from({ length: 8 }, (_, index) =>
    renderAvatar("LABELED_TEST_DATASET", { ...person, id: `commenter-${index}` }));
  assert.ok(new Set(avatars).size > 1);
});

test("supplied and API runs use neutral initials instead of an illustration", () => {
  const avatar = renderAvatar("SUPPLIED");
  assert.equal(avatar, renderAvatar("API", { ...person, id: "commenter-2" }));
  assert.match(avatar, /aria-label="Initials avatar for Test Person"/);
  assert.match(avatar, /<text\b[^>]*>TP<\/text>/);
  assert.doesNotMatch(avatar, /Illustrated placeholder|<path\b/);
});

test("avatars beside a visible name are decorative", () => {
  const avatar = renderToStaticMarkup(<CommenterAvatar person={person} source="LABELED_TEST_DATASET" decorative />);
  assert.match(avatar, /aria-hidden="true"/);
  assert.doesNotMatch(avatar, /aria-label=|<title>/);
});

test("a local photo applies only to its commenter and never replaces a labeled illustration", () => {
  const photo = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j+9sAAAAASUVORK5CYII=";
  const photos = new Map([[person.id, photo]]);
  const renderWithPhoto = (source: Source, commenter = person, decorative = false) => renderToStaticMarkup(
    <ProfilePhotos value={photos}><CommenterAvatar person={commenter} source={source} decorative={decorative} /></ProfilePhotos>,
  );

  assert.match(renderWithPhoto("SUPPLIED"), /<img[^>]+alt="Profile photo of Test Person"/);
  assert.match(renderWithPhoto("API", person, true), /<img[^>]+alt=""[^>]+aria-hidden="true"/);
  assert.doesNotMatch(renderWithPhoto("SUPPLIED"), /\/_next\/image/);
  assert.equal(renderWithPhoto("LABELED_TEST_DATASET"), renderAvatar("LABELED_TEST_DATASET"));
  const another = { id: "commenter-2", display_name: person.display_name };
  assert.equal(renderWithPhoto("SUPPLIED", another), renderAvatar("SUPPLIED", another));
});
