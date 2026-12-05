import L from "@/lib/leaflet-rotated";

const NEVERIN_URL = "https://www.neverin.hr";

/** Compact "Neverin" shortcut placed under the north (rotation) control. */
export function addNeverinControl(map: L.Map) {
  const control = new L.Control({ position: "topright" });
  control.onAdd = () => {
    const div = L.DomUtil.create("div", "leaflet-control neverin-control");
    const link = L.DomUtil.create("a", "", div);
    link.href = NEVERIN_URL;
    link.target = "_blank";
    link.rel = "noreferrer";
    link.textContent = "Neverin";
    link.setAttribute("aria-label", "Apri il sito Neverin");
    L.DomEvent.disableClickPropagation(div);
    L.DomEvent.disableScrollPropagation(div);
    return div;
  };
  control.addTo(map);
}
