// STL - Downtown St. Louis
const lat = 38.627;
const lon = -90.199;

// APIs (Open-Meteo, no key required)
const apiUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=apparent_temperature&temperature_unit=fahrenheit`;
const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi`;
const nwsAlertsUrl = `https://api.weather.gov/alerts/active?point=${lat},${lon}`;

// Seasons
const astrologicalSubSeasons = {
  earlySpring: { start: "03-20", end: "04-19" },
  midSpring: { start: "04-19", end: "05-22" },
  lateSpring: { start: "05-22", end: "06-21" },
  earlySummer: { start: "06-21", end: "07-21" },
  midSummer: { start: "07-21", end: "08-22" },
  lateSummer: { start: "08-22", end: "09-22" },
  earlyFall: { start: "09-22", end: "10-22" },
  midFall: { start: "10-22", end: "11-21" },
  lateFall: { start: "11-21", end: "12-21" },
  earlyWinter: { start: "12-21", end: "01-19" },
  midWinter: { start: "01-19", end: "02-18" },
  lateWinter: { start: "02-18", end: "03-20" },
};

// Mapping to the list index.
const seasonsIndexes = {
  Winter: 0,
  "Fool's Spring": 1,
  "Second Winter": 2,
  "Spring of Deception": 3,
  "Third Winter": 4,
  "The Pollening": 5,
  "Actual Spring": 6,
  "Siren Season": 7,
  Summer: 8,
  "Hell's Front Porch": 9,
  "False Fall": 10,
  "Second Summer": 11,
  "Actual Fall": 12,
};

function getMeanAndStd(now) {
  // Convert to local timezone to match historical data
  let localTime = new Date(
    now.toLocaleString("en-US", { timeZone: "America/Chicago" }),
  );
  let dayOfYear = Math.floor(
    (localTime - new Date(localTime.getFullYear(), 0, 0)) / 1000 / 60 / 60 / 24,
  );
  let dayHour = `${dayOfYear.toString().padStart(3, "0")}-${localTime
    .getHours()
    .toString()
    .padStart(2, "0")}`;
  let mean = temps[dayHour].mean;
  let std = temps[dayHour].std;
  return { mean, std };
}

function checkIfCold(now, tempF) {
  let { mean, std } = getMeanAndStd(now);
  return tempF < mean - 1.5 * std;
}

function checkIfHot(now, tempF) {
  let { mean, std } = getMeanAndStd(now);
  return tempF > mean + 1.5 * std;
}

function getAstrologicalSubSeason(now) {
  // Convert to local timezone for consistency
  let localTime = new Date(
    now.toLocaleString("en-US", { timeZone: "America/Chicago" }),
  );
  let day = localTime.getDate();
  let month = localTime.getMonth();
  let date = `${(month + 1).toString().padStart(2, "0")}-${day
    .toString()
    .padStart(2, "0")}`;
  for (let subSeason in astrologicalSubSeasons) {
    let { start, end } = astrologicalSubSeasons[subSeason];
    // earlyWinter wraps past New Year's, so its start is after its end.
    let inRange =
      start < end
        ? date >= start && date < end
        : date >= start || date < end;
    if (inRange) {
      return subSeason;
    }
  }
  throw new Error("Date not in any sub season: " + date);
}

function checkForSevereAlerts(alertData) {
  const severeEvents = [
    "Tornado Warning",
    "Tornado Watch",
    "Severe Thunderstorm Warning",
    "Severe Thunderstorm Watch",
  ];
  if (alertData && alertData.features) {
    return alertData.features.some((f) =>
      severeEvents.includes(f.properties.event),
    );
  }
  return false;
}

function getSeason(now, tempF, aqiScore, hasSevereAlert) {
  let isHot = checkIfHot(now, tempF);
  let isCold = checkIfCold(now, tempF);
  let isMid = !isHot && !isCold;
  let season = getAstrologicalSubSeason(now);
  console.log(isHot, isCold, isMid, season);

  if (season.match("Winter")) {
    if (isCold || isMid) {
      if (season === "earlyWinter" || season === "midWinter") {
        return "Winter";
      }
      if (season === "lateWinter") {
        return "Second Winter";
      }
    }
    if (isHot) {
      return "Fool's Spring";
    }

    // In non-winter seasons, check for severe weather first, then AQI.
  } else if (hasSevereAlert) {
    return "Siren Season";
  } else if (aqiScore > 3) {
    return "Hell's Front Porch";
  }

  if (season.match("Spring")) {
    if (isCold) {
      return "Third Winter";
    }
    if (isMid || isHot) {
      if (season === "earlySpring") {
        return "Spring of Deception";
      }
      if (season === "midSpring" || season === "lateSpring") {
        if (isMid) {
          return "Actual Spring";
        }
        if (isHot) {
          return "The Pollening";
        }
      }
    }
  }

  if (season.match("Summer")) {
    if (isHot) {
      return "Hell's Front Porch";
    }
    if (isMid || isCold) {
      if (season === "earlySummer" || season === "midSummer") {
        return "Summer";
      }
      if (season === "lateSummer") {
        return "False Fall";
      }
    }
  }

  if (season.match("Fall")) {
    if (isCold) {
      return "Winter";
    }
    if (isMid) {
      return "Actual Fall";
    }
    if (isHot) {
      return "Second Summer";
    }
  }
  throw new Exception(
    "Please email devon@peticol.as with the current date, time, and if you wore a jacket today.",
  );
}

function bucketUsAqi(aqi) {
  if (aqi <= 50) return 1;
  if (aqi <= 100) return 2;
  if (aqi <= 150) return 3;
  if (aqi <= 200) return 4;
  return 5;
}

function describeAqi(aqiScore) {
  if (aqiScore === 1) {
    return "Good";
  } else if (aqiScore === 2) {
    return "Fair";
  } else if (aqiScore === 3) {
    return "Moderate";
  } else if (aqiScore === 4) {
    return "Poor";
  } else {
    return "Very Poor";
  }
}

function getExplainerString(now, tempF, aqiScore, hasSevereAlert) {
  let { mean, std } = getMeanAndStd(now);
  let tempDeviations = (tempF - mean) / std;
  // Convert to local timezone for display
  let localTime = new Date(
    now.toLocaleString("en-US", { timeZone: "America/Chicago" }),
  );
  let timeParts = localTime.toString().split(" ");
  let amPm = localTime.getHours() < 12 ? "AM" : "PM";
  let hour = localTime.getHours() % 12;
  hour = hour === 0 ? 12 : hour;
  let absTempDeviations = Math.abs(tempDeviations);
  let stddevPrefix = "";
  if (absTempDeviations < 0.5) {
    stddevPrefix = "a mere ";
  }
  if (absTempDeviations > 3) {
    stddevPrefix = "an astonishing ";
  }
  let str = "";
  if (absTempDeviations < 0.05) {
    str = `It is currently almost the exact temperature expected for ${timeParts[1]} ${timeParts[2]}. How funny.`;
  } else {
    let warmerColder = tempDeviations > 0 ? "warmer" : "colder";
    str = `It is currently ${stddevPrefix}${absTempDeviations.toFixed(
      2,
    )} standard deviations ${warmerColder} than expected for ${timeParts[1]} ${
      timeParts[2]
    }.`;
    if (absTempDeviations > 3) {
      str += ` You poor bastard.`;
    }
  }
  if (hasSevereAlert) {
    str += `\nThere is an active tornado or severe thunderstorm alert.`;
  }
  if (aqiScore > 3) {
    str += `\nThe air quality is "${describeAqi(aqiScore)}"`;
  }
  return str;
}

function dateStr() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0"); // Months are zero-based, so we add 1
  const day = String(today.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

window.addEventListener("load", () => {
  Promise.all([
    fetch(apiUrl).then((r) => r.json()),
    fetch(aqiUrl).then((r) => r.json()),
    fetch(nwsAlertsUrl)
      .then((r) => r.json())
      .catch(() => null),
  ]).then(([weatherData, aqiData, alertData]) => {
    console.log(weatherData);

    let tempF = weatherData.current.apparent_temperature;
    let aqiScore = bucketUsAqi(aqiData.current.us_aqi);
    let hasSevereAlert = checkForSevereAlerts(alertData);

    let now = new Date();
    let season = getSeason(now, tempF, aqiScore, hasSevereAlert);
    let explainer = getExplainerString(now, tempF, aqiScore, hasSevereAlert);

    if (now.toDateString() === "Wed Nov 06 2024") {
      season = "Hell's Front Porch";
    }

    console.log(tempF, aqiData, season, explainer);

    let seasonIndex = seasonsIndexes[season];
    let seasonLi = document.querySelectorAll("li")[seasonIndex];
    seasonLi.classList.add("current");

    document.querySelector("#explainer").innerText = explainer;

    // Ensure DOM updates before running html2canvas
    requestAnimationFrame(() => {
      html2canvas(document.getElementById("capture"), {
        onclone: async function (doc) {
          // doc.getElementById("url").style = "display: block;";
        },
      })
        .then(function (canvas) {
          // Now create a Blob and File from the updated canvas
          return new Promise((resolve) => {
            canvas.toBlob(function (blob) {
              let imageFile = new File(
                [blob],
                "12seasons-stl-" + dateStr() + ".png",
                { type: "image/png" },
              );
              let imageUrl = URL.createObjectURL(blob); // Create URL from blob
              resolve({ imageFile, imageUrl });
            });
          });
        })
        .then(({ imageFile, imageUrl }) => {
          // Share button
          if (
            navigator.canShare &&
            navigator.canShare({ files: [imageFile] })
          ) {
            document.getElementById("share-btn").style.display =
              "inline-block";
            document
              .getElementById("share-btn")
              .addEventListener("click", function (event) {
                event.preventDefault(); // Prevent default anchor behavior
                navigator
                  .share({
                    title: "12seasons STL - " + dateStr(),
                    files: [imageFile],
                  })
                  .then(() => console.log("Successfully shared"))
                  .catch((error) =>
                    console.error("Error sharing:", error),
                  );
              });
          }

          // Download button
          document.getElementById("download-btn").style.display =
            "inline-block";
          document
            .getElementById("download-btn")
            .addEventListener("click", function (event) {
              event.preventDefault(); // Prevent default anchor behavior
              const link = document.createElement("a");
              link.href = imageUrl; // Use blob URL for download
              link.download = "12seasons-stl-" + dateStr() + ".png"; // The filename for download
              link.click();
            });
        });
    });
  });
});
