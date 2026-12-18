function login(credentials) {
  const { email, password } = credentials || {};

  if (typeof email !== "string" || !email.trim()) {
    return {
      statusCode: 400,
      body: { error: "Email is required" }
    };
  }

  if (typeof password !== "string" || !password.trim()) {
    return {
      statusCode: 400,
      body: { error: "Password is required" }
    };
  }

  const normalizedEmail = email.trim();
  return {
    statusCode: 200,
    body: {
      authenticated: true,
      user: {
        email: normalizedEmail,
        name: normalizedEmail.split("@")[0] || "Team Member"
      }
    }
  };
}

module.exports = login;
