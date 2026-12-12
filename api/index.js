module.exports = async function handler(request, response) {
  const apiKey = process.env.BALLDONTLIE_API_KEY;

  if (!apiKey) {
    return response.status(500).json({
      error: "The server API key has not been configured."
    });
  }

  const action = request.query.action;

  try {
    let apiUrl;

    if (action === "players") {
      const search = String(request.query.search || "").trim();

      if (!search) {
        return response.status(400).json({
          error: "A player name is required."
        });
      }

      apiUrl =
        "https://api.balldontlie.io/v1/players?search=" +
        encodeURIComponent(search);
    } else if (action === "stats") {
      const playerId = String(request.query.playerId || "").trim();

      if (!playerId) {
        return response.status(400).json({
          error: "A player ID is required."
        });
      }

      apiUrl =
        "https://api.balldontlie.io/nba/v1/season_averages/general" +
        "?season=2026" +
        "&season_type=regular" +
        "&type=base" +
        "&player_ids[]=" +
        encodeURIComponent(playerId);
    } else {
      return response.status(400).json({
        error: "Invalid API action."
      });
    }

    const apiResponse = await fetch(apiUrl, {
      headers: {
        Authorization: apiKey
      }
    });

    const data = await apiResponse.json();

    if (!apiResponse.ok) {
      return response.status(apiResponse.status).json({
        error:
          data?.error?.message ||
          data?.error ||
          "The NBA statistics request failed."
      });
    }

    response.setHeader(
      "Cache-Control",
      "s-maxage=300, stale-while-revalidate=600"
    );

    return response.status(200).json(data);
  } catch (error) {
    console.error(error);

    return response.status(500).json({
      error: "The server could not retrieve NBA data."
    });
  }
};
