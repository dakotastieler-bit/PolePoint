const poleInput = document.getElementById("poleId");
const searchButton = document.getElementById("searchButton");
const latitudeText = document.getElementById("latitude");
const longitudeText = document.getElementById("longitude");
const mapsButton = document.getElementById("mapsButton");
const copyButton = document.getElementById("copyButton");
function clearResults() {
  latitudeText.textContent = "Latitude: --";
  longitudeText.textContent = "Longitude: --";
  mapsButton.disabled = true;
  copyButton.disabled = true;
}

poleInput.addEventListener("input", clearResults);
searchButton.addEventListener("click", async function () {
  const poleId = poleInput.value.trim();
clearResults();

if (poleId === "") {
  alert("Please enter a pole ID.");
  return;
}
  searchButton.disabled = true;
searchButton.textContent = "Searching...";
poleInput.disabled = true;

try {
  const url = "https://services1.arcgis.com/ePo6UhbBpZFy1wO2/arcgis/rest/services/Transmission_and_Distribution_Public/FeatureServer/0/query";

  const params = new URLSearchParams({
    where: "DistributionPole_ID='" + poleId.replaceAll("'", "''") + "'",
    outFields: "DistributionPole_ID",
    returnGeometry: "true",
    outSR: "4326",
    f: "json"
  });

  const response = await fetch(url + "?" + params);
  const data = await response.json();

  if (data.error) {
  alert("ArcGIS returned an error.");
  return;
}

if (!data.features || data.features.length !== 1) {
  alert("No unique matching pole found.");
  return;
}

const geometry = data.features[0].geometry;

const latitude = geometry.y.toFixed(6);
const longitude = geometry.x.toFixed(6);

latitudeText.textContent = "Latitude: " + latitude;
longitudeText.textContent = "Longitude: " + longitude;
  mapsButton.disabled = false;
copyButton.disabled = false;

mapsButton.onclick = function () {
  window.open(
    "https://www.google.com/maps/search/?api=1&query=" +
    latitude + "," + longitude,
    "_blank"
  );
};
 copyButton.onclick = async function () {
  try {
    await navigator.clipboard.writeText(
      latitude + ", " + longitude
    );
    alert("Coordinates copied!");
  } catch {
    alert("Unable to copy. Please copy manually.");
  }
}; 
  } catch (error) {
  clearResults();
  alert("Unable to retrieve pole data. Please try again.");
  console.error(error);
} finally {
  searchButton.disabled = false;
  searchButton.textContent = "Locate Pole";
  poleInput.disabled = false;
}
});