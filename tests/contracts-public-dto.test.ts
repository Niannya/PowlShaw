import { expect, it } from "vitest";
import { toEventMatchGroupDto, toPublicWorkReadingDto, type WorkRow } from "@powlshaw/contracts";

it("keeps the public side-note anchor id while dropping non-whitelisted metadata", () => {
  const work = {
    visibility: "published",
    content_html: '<p>正文<span data-ps-sidenote-id="sn-1">①</span></p>',
    sidenotes_json: JSON.stringify([
      { id: "sn-1", index: 1, label: "①", contentHtml: "<p>旁注</p>", editorUserId: "private" },
    ]),
    bgm_meta_json: null,
  } as WorkRow;
  expect(toPublicWorkReadingDto(work)?.sidenotes).toEqual([
    { id: "sn-1", index: 1, label: "①", contentHtml: "<p>旁注</p>" },
  ]);
});

it("projects shorthand BP locks into public tag labels without storing or exposing a draw", () => {
  const row = {
    id: "internal-group",
    event_id: "internal-event",
    group_code: "G1",
    title: "第一组",
    roster_slots_json: "[]",
    bp_log_json: JSON.stringify({ lockedTagIds: ["public-id", "private-id"] }),
    is_settled: 1,
    overridden_by_curator: 0,
    sort_order: 1,
    created_at: "2026-12-01T01:00:01.000Z",
  } as const;
  expect(toEventMatchGroupDto(row, new Map([["public-id", "镜像"]])).bpLog).toEqual({
    drawnTagNames: [],
    firstPickFaction: null,
    steps: [],
    lockedTagNames: ["镜像"],
  });
});
