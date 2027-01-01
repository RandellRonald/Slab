import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

import { App } from "./App";
import { AuthProvider } from "../features/auth/AuthProvider";

// jsdom has no WebGL2 context. Keep the real application shell, routes and
// content while replacing only the MapLibre rendering boundary. This does
// not simulate map tiles, GPU rendering or the map's load/animation event.
vi.mock("maplibre-gl", () => {
  class MapMock {
    addControl() {}
    on() {}
    once() {}
    loaded() { return false; }
    remove() {}
  }
  class MarkerMock {
    setLngLat() { return this; }
    addTo() { return this; }
    remove() {}
  }
  class NavigationControlMock {}
  const api = { Map: MapMock, Marker: MarkerMock, NavigationControl: NavigationControlMock };
  return { ...api, default: api };
});

function renderApp(path = "/") {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>
  );
}

beforeEach(() => {
  localStorage.clear();
});
afterEach(cleanup);

describe("App", () => {
  it("renders the current landing page and discoverable equipment navigation", async () => {
    renderApp();

    expect(await screen.findByRole("heading", { level: 1, name: /construction equipment/i }, { timeout: 5000 }))
      .toBeInTheDocument();
    expect(screen.getByRole("link", { name: "SLAB home" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("heading", { name: "Know Where Your Equipment Is." })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View providers for Excavators" }))
      .toHaveAttribute("href", "/equipment/excavators");
    expect(screen.getByRole("link", { name: "Start Booking" })).toHaveAttribute("href", "/booking");
  });

  it.each([
    ["/booking", "Customer sign in"],
    ["/customer/workspace", "Customer sign in"],
    ["/provider", "Provider sign in"],
    ["/admin", "Admin sign in"]
  ])("redirects an unauthenticated visitor from %s to the appropriate sign-in page", async (path, heading) => {
    renderApp(path);
    expect(await screen.findByRole("heading", { level: 1, name: heading })).toBeInTheDocument();
  });
});
