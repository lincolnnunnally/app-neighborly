import test from "node:test";
import assert from "node:assert/strict";
import { reverseGeocode } from "../src/lib/community/place.ts";

const town = { zip: "30474", city: "Vidalia", state: "GA", state_name: "Georgia" };

test("use my location answers with the middle of the town, not where the person is standing", async () => {
  const real = globalThis.fetch;
  try {
    globalThis.fetch = async (url) =>
      Response.json({ places: [String(url).endsWith("/at") ? { ...town, lat: 32.218, lng: -82.413 } : { ...town, lat: 32.1934, lng: -82.4067 }] });
    const geo = await reverseGeocode(32.21771, -82.41341);
    assert.deepEqual([geo.city, geo.lat, geo.lon], ["Vidalia", 32.1934, -82.4067]);

    // The town is known but its middle cannot be looked up: no answer beats the person's own spot.
    globalThis.fetch = async (url) =>
      String(url).endsWith("/at") ? Response.json({ places: [{ ...town, lat: 32.218, lng: -82.413 }] }) : new Response("{}", { status: 503 });
    assert.equal(await reverseGeocode(32.21771, -82.41341), null);
  } finally {
    globalThis.fetch = real;
  }
});
