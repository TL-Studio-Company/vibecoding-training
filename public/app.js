"use strict";

const towns = {
  kuching: {
    name: "Kuching",
    coordinates: [1.5535, 110.3593],
    subtitle: "The city by the river",
    description: "Sarawak's capital, known for its waterfront, heritage, and food.",
    index: "01 / 02"
  },
  miri: {
    name: "Miri",
    coordinates: [4.3995, 113.9914],
    subtitle: "Where the coast meets adventure",
    description: "A coastal city and a gateway to Sarawak's remarkable national parks.",
    index: "02 / 02"
  }
};

const buttons = document.querySelectorAll(".town-button");
const title = document.getElementById("map-title");
const subtitle = document.getElementById("map-subtitle");
const index = document.getElementById("map-index");
const error = document.getElementById("map-error");

if (typeof L === "undefined") {
  error.textContent = "The map could not be loaded. Please check your connection and refresh the page.";
  error.hidden = false;
} else {
  const map = L.map("map", { zoomControl: false, scrollWheelZoom: false });
  L.control.zoom({ position: "topright" }).addTo(map);
  const tiles = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
    maxZoom: 19,
    attribution: 'Tiles &copy; Esri &mdash; Sources: Esri, HERE, Garmin, USGS, Intermap, INCREMENT P, NRCan, Esri Japan, METI, Esri China (Hong Kong), Esri Korea, Esri (Thailand), NGCC, <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, and the GIS User Community'
  }).addTo(map);
  tiles.on("tileerror", () => {
    error.textContent = "Some map tiles could not be loaded. Please check your connection.";
    error.hidden = false;
  });

  const icon = L.divIcon({
    className: "map-pin",
    html: "<span></span>",
    iconSize: [34, 34],
    iconAnchor: [17, 34],
    popupAnchor: [0, -32]
  });
  const markers = {};
  Object.entries(towns).forEach(([key, town]) => {
    markers[key] = L.marker(town.coordinates, { icon, title: town.name, alt: town.name })
      .bindPopup(`<strong>${town.name}</strong><br>${town.description}`)
      .addTo(map);
    markers[key].on("click", () => selectTown(key, false));
  });

  function selectTown(key, moveMap = true) {
    const town = towns[key];
    buttons.forEach((button) => {
      const selected = button.dataset.town === key;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });

    Object.entries(markers).forEach(([markerKey, marker]) => {
      if (key === "all" || markerKey === key) marker.addTo(map);
      else map.removeLayer(marker);
    });

    if (town) {
      title.textContent = town.name;
      subtitle.textContent = town.subtitle;
      index.textContent = town.index;
      if (moveMap) {
        map.setView(town.coordinates, 11);
        markers[key].openPopup();
      }
    } else {
      title.textContent = "All of Sarawak";
      subtitle.textContent = "A little corner of Borneo, Malaysia";
      index.textContent = "01 — 02";
      map.closePopup();
      map.fitBounds([[0.7, 109.5], [5.4, 115.8]], { padding: [20, 20] });
    }
  }

  buttons.forEach((button) => {
    button.addEventListener("click", () => selectTown(button.dataset.town));
  });
  selectTown("all");
}
