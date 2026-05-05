const { handler } = require("./lambda");

// Simple local invocation helper for sanity checks.
handler(
  {
    httpMethod: "GET",
    path: "/api/health",
    headers: {},
  },
  {}
)
  .then((response) => {
    console.log("Lambda response:", response);
  })
  .catch((error) => {
    console.error(error);
  });
